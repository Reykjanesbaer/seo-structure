#!/usr/bin/env node
// Afritun á efni úr Payload CMS Reykjanesbæjar (opið, birt efni) yfir í JSON og markdown.
// Engin ytri dependencies. Keyrt með: node scripts/export.mjs
//
// Úttak:
//   backup/json/<collection>.json   – hrátt JSON (depth=0, locale=is), raðað eftir id
//   backup/markdown/pages/...       – ein .md skrá á hverja síðu (frontmatter + texti)
//   backup/markdown/news/...        – fréttir
//   backup/markdown/events/...      – viðburðir
//   docs/sidur.md / sidur.csv / sidur.json – yfirlit yfir allar síður (collections/pages)
//   docs/seo-uttekt.md              – sjálfvirk SEO úttekt skv. reglur/seo-rules.json

import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const API = process.env.PAYLOAD_API || 'https://reykjanesbaer.payload.is/api'
const CMS_ADMIN = 'https://reykjanesbaer.payload.is/admin/collections'

const COLLECTIONS = [
  'tenants', 'pages', 'news', 'events', 'frontpage', 'layout', 'people', 'tags',
  'eventTags', 'locations', 'media', 'urls', 'committees', 'meetings', 'cases', 'eventRepetitions',
]

async function fetchAll(collection) {
  const docs = []
  for (let page = 1; ; page++) {
    const url = `${API}/${collection}?limit=100&page=${page}&depth=0&locale=is&sort=createdAt`
    let res
    for (let attempt = 1; attempt <= 3; attempt++) {
      res = await fetch(url, { headers: { accept: 'application/json' } })
      if (res.ok) break
      await new Promise((r) => setTimeout(r, 1000 * attempt))
    }
    if (!res.ok) throw new Error(`${collection}: HTTP ${res.status}`)
    const json = await res.json()
    docs.push(...json.docs)
    if (!json.hasNextPage) break
  }
  return docs.sort((a, b) => String(a.id).localeCompare(String(b.id)))
}

// ---------- Lexical -> markdown ----------

export function makeLexical(ctx) {
  const linkHref = (fields = {}) => {
    if (fields.linkType === 'internal' && fields.doc) {
      const v = typeof fields.doc.value === 'object' ? fields.doc.value?.id : fields.doc.value
      return ctx.urlForDoc(fields.doc.relationTo, v) || `#${fields.doc.relationTo}:${v}`
    }
    return fields.url || ''
  }
  const inline = (nodes = []) => nodes.map(node).join('')
  const fmt = (n) => {
    let t = n.text || ''
    if (!t.trim()) return t
    if (n.format & 1) t = `**${t}**`
    if (n.format & 2) t = `*${t}*`
    return t
  }
  function node(n) {
    switch (n.type) {
      case 'text': return fmt(n)
      case 'linebreak': return '  \n'
      case 'link':
      case 'autolink': return `[${inline(n.children)}](${linkHref(n.fields)})`
      case 'paragraph': return inline(n.children) + '\n\n'
      case 'heading': return `${'#'.repeat(Math.min(6, Number(String(n.tag).replace('h', '')) || 2))} ${inline(n.children)}\n\n`
      case 'quote': return `> ${inline(n.children)}\n\n`
      case 'list': return list(n, 0) + '\n'
      case 'upload': {
        const m = ctx.media.get(typeof n.value === 'object' ? n.value?.id : n.value)
        if (!m) return ''
        return m.mimeType?.startsWith('image/') ? `![${m.alt || ''}](${m.url})\n\n` : `[${m.title || m.filename}](${m.url})\n\n`
      }
      case 'table': {
        const rows = (n.children || []).map((r) => (r.children || []).map((c) => inline((c.children || []).flatMap((p) => p.children || [])).replace(/\|/g, '\\|').replace(/\n/g, ' ').trim()))
        if (!rows.length) return ''
        const w = Math.max(...rows.map((r) => r.length))
        const line = (r) => `| ${Array.from({ length: w }, (_, i) => r[i] ?? '').join(' | ')} |`
        return [line(rows[0]), `| ${Array(w).fill('---').join(' | ')} |`, ...rows.slice(1).map(line)].join('\n') + '\n\n'
      }
      default: return n.children ? inline(n.children) : ''
    }
  }
  function list(n, depth) {
    const ordered = n.listType === 'number' || n.tag === 'ol'
    return (n.children || []).map((li, i) => {
      const nested = (li.children || []).filter((c) => c.type === 'list')
      const own = (li.children || []).filter((c) => c.type !== 'list')
      const bullet = ordered ? `${i + 1}.` : '-'
      const text = nested.length && !own.length ? '' : `${'  '.repeat(depth)}${bullet} ${inline(own).trim()}\n`
      return text + nested.map((l) => list(l, depth + 1)).join('')
    }).join('')
  }
  const toMd = (rt) => (rt && rt.root ? inline(rt.root.children).replace(/\n{3,}/g, '\n\n').trim() : '')
  const toText = (rt) => toMd(rt).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*#>|`-]/g, ' ').replace(/\s+/g, ' ').trim()
  return { toMd, toText, linkHref }
}

function blocksToMd(blocks = [], lex, ctx) {
  const out = []
  const linkMd = (l, fallbackLabel) => {
    if (!l) return ''
    let href = l.url
    if (l.type === 'reference' && l.reference) href = ctx.urlForDoc(l.reference.relationTo, typeof l.reference.value === 'object' ? l.reference.value?.id : l.reference.value)
    if (l.type === 'file' && l.file) href = ctx.media.get(typeof l.file === 'object' ? l.file?.id : l.file)?.url
    const label = l.label || fallbackLabel || href
    return href ? `[${label}](${href})` : label || ''
  }
  for (const b of blocks || []) {
    if (b.hideBlock) { out.push(`<!-- falinn kubbur: ${b.blockType} -->`); continue }
    switch (b.blockType) {
      case 'TextBlock': out.push(lex.toMd(b.text)); break
      case 'QuoteBlock': out.push(lex.toMd(b.text).split('\n').map((l) => `> ${l}`).join('\n') + (b.cite ? `\n> — ${b.cite}${b.role ? ', ' + b.role : ''}` : '')); break
      case 'AccordionBlock':
        if (b.title) out.push(`## ${b.title}`)
        for (const it of b.accordionItems || []) out.push(`### ${it.title}\n\n${lex.toMd(it.text)}`)
        break
      case 'DescriptionListBlock':
        out.push([b.kicker && `*${b.kicker}*`, b.title && `## ${b.title}`, lex.toMd(b.text)].filter(Boolean).join('\n\n'))
        for (const it of b.items || []) out.push(`**${it.title}**\n\n${lex.toMd(it.text)}`)
        break
      case 'CardListBlock':
        if (b.title) out.push(`## ${b.title}`)
        out.push((b.cards || []).map((c) => `- ${c.title || ''}${linkMd(c.link, c.title) ? ' — ' + linkMd(c.link, c.title) : ''}${c.text ? ': ' + lex.toText(c.text) : ''}`).join('\n'))
        if (linkMd(b.link)) out.push(linkMd(b.link))
        break
      case 'PageLinkListBlock':
        out.push([b.kicker && `*${b.kicker}*`, b.title && `## ${b.title}`, lex.toMd(b.text)].filter(Boolean).join('\n\n'))
        out.push((b.links || []).map((l) => `- ${linkMd(l.link)}`).join('\n'))
        break
      case 'SingleCardBlock':
        out.push([b.title && `## ${b.title}`, lex.toMd(b.text), ...(b.links || []).map((l) => `- ${linkMd(l.link)}`)].filter(Boolean).join('\n\n'))
        break
      case 'MediaBlock': {
        const ids = b.isCarousel ? (b.items || []).map((i) => i.image) : [b.image]
        for (const id of ids) { const m = ctx.media.get(id); if (m) out.push(`![${m.alt || ''}](${m.url})`) }
        if (b.caption) out.push(`*${b.caption}*`)
        break
      }
      case 'EmbedBlock': out.push('<!-- EmbedBlock (ívafinn kóði, sjá JSON) -->'); break
      default: out.push(`<!-- ${b.blockType}${b.title ? ': ' + b.title : ''} -->`)
    }
  }
  return out.filter((s) => s && s.trim()).join('\n\n')
}

const yamlStr = (v) => (v == null ? '' : JSON.stringify(String(v)))
const csvCell = (v) => { const s = v == null ? '' : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
const mdCell = (v) => (v == null || v === '' ? '' : String(v).replace(/\|/g, '\\|').replace(/\n/g, ' '))

async function write(rel, data) {
  const file = path.join(ROOT, rel)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, data)
}

// ---------- SEO úttekt ----------

export function auditPage(p, rules, ctx) {
  const issues = []
  const r = rules.limits
  const t = (p.meta?.title || '').trim()
  const d = (p.meta?.description || '').trim()
  const suffixLen = rules.site.titleSuffix.length
  if (p.template === 'placeholder' || p.noindex) return issues
  if (!t) issues.push(['villa', 'Vantar meta.title'])
  else {
    if (t.length + suffixLen > r.titleTotalMax) issues.push(['aðvörun', `meta.title ${t.length} stafir + "${rules.site.titleSuffix}" = ${t.length + suffixLen} > ${r.titleTotalMax}`])
    if (t.length < r.titleMin) issues.push(['aðvörun', `meta.title of stuttur (${t.length} < ${r.titleMin})`])
    if (/(í Reykjanesbæ|Reykjanesbær)\s*$/i.test(t) && rules.site.titleSuffix) issues.push(['ábending', 'meta.title endar á "Reykjanesbær" en vefurinn bætir sjálfur við " - Reykjanesbær"'])
    if (p.meta?.title !== t) issues.push(['ábending', 'meta.title hefur bil fremst/aftast'])
  }
  if (!d) issues.push(['villa', 'Vantar meta.description'])
  else {
    if (d.length > r.descriptionMax) issues.push(['aðvörun', `meta.description of löng (${d.length} > ${r.descriptionMax})`])
    if (d.length < r.descriptionMin) issues.push(['aðvörun', `meta.description of stutt (${d.length} < ${r.descriptionMin})`])
    if (p.meta?.description !== d) issues.push(['ábending', 'meta.description hefur bil fremst/aftast'])
    if (/\n/.test(d)) issues.push(['ábending', 'meta.description inniheldur línubil'])
  }
  if (!p.meta?.image) issues.push(['ábending', 'Vantar meta.image (deilimynd)'])
  else {
    const m = ctx.media.get(p.meta.image)
    if (m && m.filesize > r.ogImageMaxBytes) issues.push(['aðvörun', `meta.image er ${(m.filesize / 1e6).toFixed(1)} MB (hámark ${(r.ogImageMaxBytes / 1e6).toFixed(1)} MB)`])
    if (m && m.width && m.width < r.ogImageMinWidth) issues.push(['aðvörun', `meta.image of mjó (${m.width}px < ${r.ogImageMinWidth}px)`])
    if (m && !m.alt && !m.decorative) issues.push(['ábending', 'meta.image vantar alt-texta'])
  }
  return issues
}

// ---------- main ----------

async function main() {
  const data = {}
  for (const c of COLLECTIONS) {
    process.stdout.write(`Sæki ${c}… `)
    data[c] = await fetchAll(c)
    console.log(data[c].length)
  }

  await rm(path.join(ROOT, 'backup'), { recursive: true, force: true })
  for (const [c, docs] of Object.entries(data)) await write(`backup/json/${c}.json`, JSON.stringify(docs, null, 2) + '\n')

  const tenants = new Map(data.tenants.map((t) => [t.id, t]))
  const media = new Map(data.media.map((m) => [m.id, m]))
  const urlById = new Map(data.urls.map((u) => [u.id, u]))
  const urlByOwner = new Map(data.urls.filter((u) => u.owner).map((u) => [`${u.owner.relationTo}:${u.owner.value}`, u.url]))
  const urlDocByOwner = new Map(data.urls.filter((u) => u.owner).map((u) => [`${u.owner.relationTo}:${u.owner.value}`, u]))
  const docUrl = (collection, doc) => {
    const viaId = typeof doc.url === 'string' ? urlById.get(doc.url)?.url : doc.url?.url
    return viaId || urlByOwner.get(`${collection}:${doc.id}`) || doc.breadcrumbs?.at(-1)?.url || null
  }
  const ctx = {
    media,
    urlForDoc: (rel, id) => {
      if (rel === 'media') return media.get(id)?.url || null
      const u = urlDocByOwner.get(`${rel}:${id}`)
      if (!u) return null
      const site = siteUrl(u.tenant)
      return site ? site + u.url : u.url
    },
  }
  const lex = makeLexical(ctx)
  const siteUrl = (tenantId) => (tenants.get(tenantId)?.siteUrl || tenants.get(tenantId)?.domain || '').replace(/\/$/, '')

  const rules = JSON.parse(await readFile(path.join(ROOT, 'reglur/seo-rules.json'), 'utf8'))

  // Síður
  const pageRows = data.pages.map((p) => {
    const rel = docUrl('pages', p)
    const site = siteUrl(p.tenant)
    const img = p.meta?.image ? media.get(p.meta.image) : null
    const issues = auditPage(p, rules, ctx)
    return {
      id: p.id,
      site: tenants.get(p.tenant)?.name || p.tenant,
      title: p.title,
      slug: p.slug,
      path: rel,
      url: rel && site ? site + rel : null,
      cms: `${CMS_ADMIN}/pages/${p.id}`,
      template: p.template,
      parent: p.parentField?.value || null,
      depth: (p.breadcrumbs || []).length,
      status: p._status,
      noindex: !!p.noindex,
      metaTitle: p.meta?.title ?? null,
      metaTitleLength: p.meta?.title ? p.meta.title.trim().length : 0,
      metaDescription: p.meta?.description ?? null,
      metaDescriptionLength: p.meta?.description ? p.meta.description.trim().length : 0,
      metaImage: img ? img.url : null,
      metaImageBytes: img ? img.filesize : null,
      placeholderUrl: p.placeholderUrl || null,
      updatedAt: p.updatedAt,
      createdAt: p.createdAt,
      seoIssues: issues.map(([lvl, msg]) => `${lvl}: ${msg}`),
    }
  }).sort((a, b) => (a.site + (a.path || '')).localeCompare(b.site + (b.path || ''), 'is'))

  await write('docs/sidur.json', JSON.stringify({ generatedAt: new Date().toISOString(), source: API, count: pageRows.length, pages: pageRows }, null, 2) + '\n')
  const csvCols = ['id', 'site', 'title', 'slug', 'path', 'url', 'cms', 'template', 'parent', 'depth', 'status', 'noindex', 'metaTitle', 'metaTitleLength', 'metaDescription', 'metaDescriptionLength', 'metaImage', 'metaImageBytes', 'placeholderUrl', 'updatedAt', 'createdAt']
  await write('docs/sidur.csv', '﻿' + [csvCols.join(';'), ...pageRows.map((r) => csvCols.map((c) => csvCell(r[c])).join(';'))].join('\n') + '\n')

  const withMeta = pageRows.filter((r) => r.metaTitle || r.metaDescription)
  const indexable = pageRows.filter((r) => r.template !== 'placeholder' && !r.noindex)
  let md = `# Yfirlit yfir allar síður (collections/pages)\n\n`
  md += `Sjálfvirkt búið til af \`scripts/export.mjs\` úr opna Payload API (aðeins birt efni). Ekki breyta handvirkt.\n\n`
  md += `- Síður alls: **${pageRows.length}**\n- Síður sem eiga að vera í leitarvélum (ekki placeholder/noindex): **${indexable.length}**\n`
  md += `- Með meta.title eða meta.description: **${withMeta.length}**\n- Með deilimynd (meta.image): **${pageRows.filter((r) => r.metaImage).length}**\n`
  md += `- Sniðmát: ${Object.entries(pageRows.reduce((a, r) => ((a[r.template] = (a[r.template] || 0) + 1), a), {})).map(([k, v]) => `${k} ${v}`).join(', ')}\n\n`
  md += `Sjá einnig [sidur.csv](sidur.csv) (opnast í Excel) og [sidur.json](sidur.json).\n\n`
  md += `| Síða | Slóð | Sniðm. | Staða | noindex | SEO titill | SEO lýsing | Mynd | CMS |\n|---|---|---|---|---|---|---|---|---|\n`
  for (const r of pageRows) {
    md += `| ${mdCell(r.title)} | ${r.url ? `[${mdCell(r.path)}](${r.url})` : ''} | ${r.template} | ${r.status} | ${r.noindex ? 'já' : ''} | ${mdCell(r.metaTitle)}${r.metaTitle ? ` (${r.metaTitleLength})` : ''} | ${mdCell(r.metaDescription)}${r.metaDescription ? ` (${r.metaDescriptionLength})` : ''} | ${r.metaImage ? '✓' : ''} | [breyta](${r.cms}) |\n`
  }
  await write('docs/sidur.md', md)

  // SEO úttekt
  let audit = `# Sjálfvirk SEO úttekt\n\nBúin til af \`scripts/export.mjs\` samkvæmt [reglur/seo-rules.json](../reglur/seo-rules.json). Placeholder- og noindex-síður eru undanskildar.\n\n`
  const withIssues = pageRows.filter((r) => r.seoIssues.length)
  const missing = indexable.filter((r) => !r.metaTitle && !r.metaDescription)
  audit += `- Síður sem eiga að vera í leit: ${indexable.length}\n- Síður án nokkurra SEO-reita: ${missing.length}\n- Síður með SEO-reiti sem brjóta reglur: ${withIssues.filter((r) => r.metaTitle || r.metaDescription).length}\n\n`
  audit += `## Síður með SEO-reiti sem þarf að laga\n\n`
  for (const r of withIssues.filter((x) => x.metaTitle || x.metaDescription)) {
    audit += `### [${r.title}](${r.url})\n\n[Opna í CMS](${r.cms})\n\n${r.seoIssues.map((i) => `- ${i}`).join('\n')}\n\n`
  }
  audit += `## Síður án SEO-reita (forgangsraða eftir umferð)\n\n| Síða | Slóð | CMS |\n|---|---|---|\n`
  for (const r of missing) audit += `| ${mdCell(r.title)} | ${r.url ? `[${mdCell(r.path)}](${r.url})` : ''} | [breyta](${r.cms}) |\n`
  await write('docs/seo-uttekt.md', audit)

  // Markdown afrit
  const fm = (obj) => '---\n' + Object.entries(obj).filter(([, v]) => v != null && v !== '').map(([k, v]) => `${k}: ${typeof v === 'boolean' || typeof v === 'number' ? v : yamlStr(v)}`).join('\n') + '\n---\n\n'
  const translit = (s) => String(s || '').toLowerCase().replace(/[áàâä]/g, 'a').replace(/ð/g, 'd').replace(/[éè]/g, 'e').replace(/í/g, 'i').replace(/[óö]/g, 'o').replace(/ú/g, 'u').replace(/ý/g, 'y').replace(/þ/g, 'th').replace(/æ/g, 'ae')
  const safe = (s) => translit(s).replace(/^\/+/, '').replace(/[^a-z0-9/_-]+/g, '-').replace(/-+/g, '-') || 'index'

  for (const p of data.pages) {
    const r = pageRows.find((x) => x.id === p.id)
    const body = [
      `# ${p.title}`,
      lex.toMd(p.description),
      ...(p.pageInfo || []).map((i) => `**${i.title || ''}** ${lex.toText(i.text)}`),
      blocksToMd(p.blocks, lex, ctx),
      p.placeholderUrl ? `Vísar á: ${p.placeholderUrl}` : '',
    ].filter((s) => s && s.trim()).join('\n\n')
    const sitePrefix = tenants.get(p.tenant)?.isMainSite || r.site === 'Reykjanesbær' ? '' : `_${safe(r.site)}/`
    await write(`backup/markdown/pages/${sitePrefix}${safe(r.path || p.slug || p.id)}.md`,
      fm({ id: p.id, title: p.title, url: r.url, template: p.template, status: p._status, noindex: !!p.noindex, metaTitle: p.meta?.title, metaDescription: p.meta?.description, metaImage: r.metaImage, updatedAt: p.updatedAt }) + body + '\n')
  }
  for (const [c, label] of [['news', 'news'], ['events', 'events']]) {
    for (const d of data[c]) {
      const rel = docUrl(c, d)
      const site = siteUrl(d.tenant)
      const body = [`# ${d.title}`, typeof d.description === 'string' ? d.description : lex.toMd(d.description), lex.toMd(d.content), blocksToMd(d.blocks, lex, ctx)].filter((s) => s && s.trim()).join('\n\n')
      await write(`backup/markdown/${label}/${safe(d.slug || d.id)}.md`,
        fm({ id: d.id, title: d.title, url: rel && site ? site + rel : rel, publishedDate: d.publishedDate, status: d._status, metaTitle: d.meta?.title, metaDescription: d.meta?.description, updatedAt: d.updatedAt }) + body + '\n')
    }
  }

  await write('backup/README.md', `# Afrit af efni úr Payload CMS\n\nSíðast uppfært: ${new Date().toISOString()}\n\nHeimild: ${API} (opið API, aðeins birt efni, locale=is, depth=0). Óbirt drög eru ekki með.\n\n| Safn | Fjöldi |\n|---|---|\n${Object.entries(data).map(([c, d]) => `| ${c} | ${d.length} |`).join('\n')}\n\n- \`json/\` – hrátt JSON, eitt skjal á safn. Tengingar eru id (depth=0); notið \`urls.json\` og \`media.json\` til að fletta upp.\n- \`markdown/\` – lesanlegur texti síðna, frétta og viðburða með frontmatter.\n`)
  console.log('Lokið.')
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => { console.error(e); process.exit(1) })
}
