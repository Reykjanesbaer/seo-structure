# SEO reglur fyrir reykjanesbaer.is

Útgáfa 1.0 · 4. desember 2026 · Vélræn útgáfa: [seo-rules.json](seo-rules.json)

Þessar reglur gilda um allt efni í Payload CMS Reykjanesbæjar (síður, fréttir, viðburðir) og eru skrifaðar þannig að bæði fólk og mállíkön (Claude, ChatGPT o.fl.) geti farið eftir þeim. Þær byggja á leiðbeiningum Google um leitarvélabestun og gervigreindarleit, og á því hvernig vefurinn er í raun byggður (sjá [greining/nuverandi-stada.md](../greining/nuverandi-stada.md)).

**Grunnhugmyndin:** Google segir sjálft að það þurfi enga sérstaka „AI-bestun“ (GEO/AEO) umfram góða leitarvélabestun. Sama efnið sem virkar vel í Google virkar vel í AI Overviews, ChatGPT search og Claude: skýr, rétt, uppfærð og vel uppbyggð svör við því sem íbúar spyrja um, á síðum sem eru aðgengilegar, hraðar og rétt merktar.

---

## 1. Hvernig vefurinn notar SEO-reitina

| Reitur í CMS | Hvert hann fer á vefnum | Athugið |
|---|---|---|
| `meta.title` | `<title>` + `og:title` + `twitter:title` | Vefurinn bætir **„ - Reykjanesbær“** sjálfur aftan við `<title>`. Ef reiturinn er tómur er heiti síðunnar notað. |
| `meta.description` | `meta description` + `og:description` | Ef tómur er hann **ekki** fylltur sjálfkrafa á öllum síðum. Skrifið alltaf. |
| `meta.image` | `og:image` + `twitter:image` | Upprunalega skráin er notuð (ekki minnkuð útgáfa). Hlaðið upp mynd í réttri stærð. |
| `noindex` | `robots: noindex` | Aðeins fyrir síður sem eiga ekki að finnast. |
| Heiti síðu (`title`) | `<h1>` og brauðmolar | Breyting færir slóðina. Ekki breyta án samþykkis. |
| `slug` | Slóð | Sama. |

Canonical slóð er sett sjálfkrafa. `robots.txt` leyfir allt og vísar á `sitemap.xml`.

## 2. SEO titill (`meta.title`)

**Lengd:** 15–45 stafir í reitnum. Með viðbótinni „ - Reykjanesbær“ (15 stafir) verður heildin þá undir 60 stöfum, sem er það sem Google sýnir yfirleitt án þess að klippa.

**Snið:**

```
<Heiti eða aðalleitarorð> | <það sem greinir síðuna>
```

eða bara `<Heiti>` ef það er nú þegar skýrt (t.d. „Fráveita og skólphreinsun“).

**Reglur:**

1. Einstakur á öllum vefnum. Tvær síður mega aldrei hafa sama titil.
2. Það sem fólk leitar að kemur fremst („Leikskólinn Völlur“, ekki „Velkomin á vef Vallar“).
3. Ekki skrifa „Reykjanesbær“ eða „í Reykjanesbæ“ aftast. Vefurinn bætir „ - Reykjanesbær“ við og annars stendur það tvisvar.
4. Eitt `|` sem aðskilnaður. Ekki blanda saman `-`, `|` og `:`.
5. Engin upphrópunarmerki, emoji, HÁSTAFIR eða upptalning leitarorða.
6. Ártal aðeins ef efnið er bundið ári (t.d. „Gjaldskrá 2026“) og þá þarf að uppfæra það um áramót.
7. Ekkert bil fremst eða aftast.

**Dæmi:**

| Slæmt | Gott |
|---|---|
| `Leikskólinn Völlur \| Fjölbreytt nám og leikur í Reykjanesbæ` (59 + 15 = 74) | `Leikskólinn Völlur \| Fjölmenningarlegur leikskóli` (49) |
| `Almannavarnir ` (bil aftast) | `Almannavarnir \| Viðbrögð í neyð` |
| `Leikskólinn Drekadalur` á síðu Asparlautar | `Leikskólinn Asparlaut \| Heilsuleikskóli` |

## 3. SEO lýsing (`meta.description`)

**Lengd:** 120–155 stafir (lágmark 70, hámark 160).

**Reglur:**

1. Ein til tvær heilar setningar á venjulegri íslensku.
2. Svarar: Hvað er þetta, fyrir hvern, og hvað get ég gert á síðunni?
3. Nefnir staðreyndir sem greina síðuna frá öðrum: aldur barna, hverfi, opnunartíma, þjónustu, ártal.
4. Nefnir Reykjanesbæ einu sinni þar sem það er eðlilegt.
5. Má enda á hvatningu („Kynntu þér…“, „Sæktu um…“, „Skoðaðu…“), en ekki sama orðalagið á öllum síðum.
6. Aldrei afrituð af annarri síðu. Aldrei klippt í miðri setningu.
7. Engin línubil eða bil aftast.

Google endurskrifar stundum lýsinguna, en góð lýsing er samt notuð oftast og er einnig það sem samfélagsmiðlar og spjallmenni sýna.

## 4. Deilimynd (`meta.image`)

1. Raunveruleg mynd af staðnum, fólkinu eða þjónustunni. Ekki merki eða textamynd.
2. **1200 × 630 px**, JPG eða WebP, helst undir 300 KB (hámark 1 MB). Vefurinn sendir upprunalegu skrána í `og:image`, svo 35 MB PNG fer beint til Facebook og Google.
3. Myndin þarf alt-texta í Skrár (Media) sem lýsir myndinni, ekki síðunni.
4. Sama mynd má vera á mörgum undirsíðum, en milliforsíður og vinsælar þjónustusíður ættu að hafa eigin mynd.

## 5. Uppbygging efnis (fyrir Google og AI-leit)

Mállíkön og AI Overviews vitna í síður sem svara spurningu skýrt og hægt er að lesa í bútum. Þetta eru sömu atriði og gera síðu góða fyrir fólk.

1. **Svarið fyrst.** Fyrsta efnisgrein (reiturinn „Lýsing“ / `description` efst á síðunni) segir í 1–3 setningum hvað síðan fjallar um. Ekki „Velkomin á síðu…“.
2. **Fyrirsagnir í röð.** Heiti síðu er `H1` (sjálfkrafa). Í textanum eru `H2` fyrir aðalkafla og `H3` undir þeim. Aldrei hoppa yfir stig og aldrei nota feitletrun sem fyrirsögn.
3. **Fyrirsagnir sem spurningar eða skýr heiti:** „Hvernig sæki ég um leikskólapláss?“, „Opnunartími“, „Gjöld“.
4. **Stuttar efnisgreinar** (2–4 setningar), punktalistar fyrir skref og töflur fyrir verð, tíma og samanburð.
5. **Áþreifanlegar staðreyndir í texta, ekki bara í myndum eða PDF:** heimilisfang, símanúmer, netfang, opnunartími, aldur, verð, dagsetningar. Efni sem er aðeins í PDF eða mynd er nánast ósýnilegt mállíkönum.
6. **Algengar spurningar** í Accordion-kubbi (`AccordionBlock`) þar sem fólk spyr endurtekið sömu spurninga.
7. **Innri tenglar** með lýsandi texta („sækja um leikskólapláss“), ekki „smelltu hér“. Tengja á yfirsíðu og skyldar síður.
8. **Uppfært efni.** Úrelt efni er verra en ekkert. Síður með ártali (gjaldskrár, fjárhagsáætlun) eru yfirfarnar um áramót.
9. **Eitt efni á síðu.** Ef tvær síður fjalla um það sama er önnur sameinuð hinni eða merkt `noindex`.
10. **Aðgengi:** alt-texti á öllum myndum sem ekki eru skraut, lýsandi tenglatexti, töflur með fyrirsagnarlínu. Aðgengi og SEO fara saman.

## 6. Sniðmát eftir tegund síðu

Notið þessi mynstur svo sams konar síður séu samræmdar. `{}` er fyllt út.

| Tegund | meta.title | meta.description (upphaf) |
|---|---|---|
| Leikskóli | `Leikskólinn {nafn} \| {sérkenni}` | `Leikskólinn {nafn} í {hverfi} er {sérkenni} leikskóli fyrir börn á aldrinum {x–y} ára. …` |
| Grunnskóli | `{Nafn}skóli \| Grunnskóli í {hverfi}` | `{Nafn} er grunnskóli fyrir nemendur í 1.–10. bekk í {hverfi}. …` |
| Þjónusta | `{Þjónusta} \| {hvað fólk getur gert}` | `{Þjónusta} hjá Reykjanesbæ: {hvað, fyrir hvern}. Kynntu þér {umsókn/réttindi/gjöld}.` |
| Stofnun/staður | `{Nafn} \| {tegund staðar}` | `{Nafn} er {tegund} við {heimilisfang}. Opnunartími, aðstaða og verð.` |
| Fjármál/skjöl | `{Skjal} {ár}` eða `{Skjal} \| {skýring}` | `{Skjal} Reykjanesbæjar fyrir {ár}. {hvað er þar}.` |
| Yfirlitssíða | `{Málaflokkur} \| {undirflokkar}` | `Yfirlit yfir {málaflokk} hjá Reykjanesbæ: {3–4 undirflokkar}.` |

Fréttir og viðburðir: titill fréttarinnar er yfirleitt nógu góður. Fyllið `meta.description` með einni setningu sem dregur fréttina saman ef inngangurinn er langur.

## 7. Slóðir

1. Lágstafir, íslenskir stafir umritaðir (á→a, ð→d, þ→th, æ→ae, ö→o), bandstrik milli orða.
2. Stuttar og varanlegar. Forðist ártal í slóð nema efnið sé bundið ári.
3. **Breyting á heiti, slug eða foreldri færir slóðina strax, líka í drögum.** Aðeins gera það með samþykki vefstjóra og setja 301 tilvísun frá gömlu slóðinni.

## 8. Tæknileg atriði (fyrir forritara)

Sjá [tæknilegar tillögur](taeknilegar-tillogur.md). Í stuttu máli: bæta við JSON-LD (Organization/GovernmentOrganization, WebSite, BreadcrumbList, og eftir tegund síðu Preschool/School/GovernmentService/Event/NewsArticle), nota minnkaða útgáfu myndar í `og:image`, bæta við `og:locale`, og birta `llms.txt`.

## 9. AI-skriðlar og llms.txt

- `robots.txt` leyfir alla skriðla. Það á að halda þannig fyrir leitarskriðla (Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot) því þeir ráða hvort vefurinn birtist og er vitnað í hann í svörum.
- Hvort þjálfunarskriðlum (GPTBot, ClaudeBot, Google-Extended, CCBot) sé leyft er stefnuákvörðun sveitarfélagsins, ekki SEO-mál. Opinbert upplýsingaefni hefur hag af því að vera rétt í mállíkönum, svo mælt er með að leyfa þá.
- `llms.txt` er ekki staðall sem Google notar og fáir skriðlar lesa það í dag. Það er samt ódýrt að birta og hjálpar spjallmennum og verkfærum sem fá slóðina beint. Drög eru í [llms.txt](llms.txt).

## 10. Verklag

1. Lesa síðuna á vefnum og efnið í CMS áður en reitir eru skrifaðir.
2. Skrifa `meta.title`, `meta.description` og velja `meta.image` samkvæmt reglum 2–4.
3. Vista sem **drög**. Ekki birta nema vefstjóri biðji um það.
4. Aldrei breyta `title`, `slug`, `parentField` eða `noindex` án samþykkis.
5. Eftir birtingu: keyra `node scripts/export.mjs` (eða bíða eftir vikulegri keyrslu) og skoða [docs/seo-uttekt.md](../docs/seo-uttekt.md).

## Heimildir

- Google Search Central: [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide), [AI features and your website](https://developers.google.com/search/docs/appearance/ai-features), [Optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Title links](https://developers.google.com/search/docs/appearance/title-link), [Snippets](https://developers.google.com/search/docs/appearance/snippet), [Structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data), [Helpful content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- OpenAI: [Overview of OpenAI crawlers](https://platform.openai.com/docs/bots)
- Anthropic: [Does Anthropic crawl data from the web?](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)
- [llms.txt tillagan](https://llmstxt.org/)
- [Open Graph protocol](https://ogp.me/), [schema.org](https://schema.org/)
