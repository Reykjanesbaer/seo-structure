# Tæknilegar tillögur fyrir framenda reykjanesbaer.is

Fyrir forritara Next.js framendans. Byggt á skoðun á lifandi vef 4. desember 2026.

## Staðan í dag

| Atriði | Staða |
|---|---|
| `<title>` | `{meta.title eða heiti} - Reykjanesbær` ✓ |
| `meta description`, `og:*`, `twitter:*` | Til staðar þegar reitir eru fylltir ✓ |
| Canonical | Til staðar ✓ |
| `html lang="is"` | ✓ |
| `robots.txt` | `Allow: /` + sitemap ✓ |
| `sitemap.xml` | Til staðar með `hreflang` fyrir `/en` ✓ |
| JSON-LD structured data | **Vantar alveg** |
| `og:image` | Notar **upprunalegu skrána** (t.d. 6036×4024 px, 35 MB PNG á Velli) |
| `og:locale` | Vantar |
| `og:type` | Alltaf `website`, líka á fréttum |
| `llms.txt` | 404 |
| `meta description` þegar reitur er tómur | Sett á sumum síðum, vantar á öðrum |

## Forgangsröðun

### 1. Minnka `og:image` (lítil vinna, mikill ávinningur)

Nota `sizes.web` eða nýja stærð `og` (1200×630, `fit: cover`, focal point) í stað `url`. Setja `og:image:width/height` í samræmi og `og:image:alt` úr `alt` reit myndarinnar. Í Payload má bæta við `imageSizes: [{ name: 'og', width: 1200, height: 630, formatOptions: { format: 'jpeg', options: { quality: 80 } } }]`.

### 2. Sjálfgefin lýsing

Ef `meta.description` er tómur: nota fyrstu ~155 stafi úr `description` reit síðunnar (klippt við heilt orð). Þannig fá allar síður lýsingu þar til hún er skrifuð handvirkt.

### 3. JSON-LD

Bæta í `<head>` (eða neðst í body) einu `<script type="application/ld+json">` með `@graph`. Gögnin verða að passa við sýnilegt efni.

Á öllum síðum:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["GovernmentOrganization", "Organization"],
      "@id": "https://www.reykjanesbaer.is/#org",
      "name": "Reykjanesbær",
      "url": "https://www.reykjanesbaer.is/",
      "logo": "https://www.reykjanesbaer.is/<slóð á merki>.png",
      "address": { "@type": "PostalAddress", "streetAddress": "Tjarnargata 12", "postalCode": "230", "addressLocality": "Reykjanesbær", "addressCountry": "IS" },
      "telephone": "+354 421 6700",
      "email": "reykjanesbaer@reykjanesbaer.is",
      "sameAs": ["<Facebook>", "<Instagram>", "<LinkedIn>"]
    },
    {
      "@type": "WebSite",
      "@id": "https://www.reykjanesbaer.is/#website",
      "url": "https://www.reykjanesbaer.is/",
      "name": "Reykjanesbær",
      "inLanguage": "is",
      "publisher": { "@id": "https://www.reykjanesbaer.is/#org" }
    },
    {
      "@type": "WebPage",
      "@id": "<canonical>#webpage",
      "url": "<canonical>",
      "name": "<meta.title || title>",
      "description": "<meta.description>",
      "inLanguage": "is",
      "isPartOf": { "@id": "https://www.reykjanesbaer.is/#website" },
      "dateModified": "<updatedAt>",
      "breadcrumb": { "@id": "<canonical>#breadcrumb" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "<canonical>#breadcrumb",
      "itemListElement": "<úr breadcrumbs reit: [{ @type: ListItem, position, name: label, item: siteUrl + url }]>"
    }
  ]
}
```

Staðfestið heimilisfang, síma og samfélagsmiðla áður en sett er inn.

Eftir tegund efnis (bætt í `@graph`):

| Efni | Tegund | Hvaðan |
|---|---|---|
| Fréttir | `NewsArticle` (`headline`, `datePublished`=`publishedDate`, `dateModified`, `image`, `publisher`) | news |
| Viðburðir | `Event` (`startDate`, `endDate`, `location` úr locations, `eventStatus`, `organizer`) | events, eventRepetitions |
| Leikskólar | `Preschool` | síður undir `/leikskolar` |
| Grunnskólar | `ElementarySchool` / `MiddleSchool` | síður undir grunnskólum |
| Sundlaugar, söfn | `PublicSwimmingPool`, `Library`, `Museum` með `openingHoursSpecification` | ef opnunartími er í skipulögðum reit |
| Þjónusta | `GovernmentService` (`serviceType`, `provider`, `areaServed`) | þjónustusíður |
| Algengar spurningar | `FAQPage` úr `AccordionBlock` þegar hann inniheldur raunverulegar spurningar og svör. Google sýnir FAQ niðurstöður aðeins fyrir opinberar stjórnvalds- og heilbrigðissíður, svo sveitarfélag getur átt rétt á þeim. | AccordionBlock |

Til að merkja tegund síðu í CMS mætti bæta við valfrjálsum reit `schemaType` (select) á pages. Annars má leiða hana af foreldri.

Prófa með [Rich Results Test](https://search.google.com/test/rich-results) og [Schema validator](https://validator.schema.org/).

### 4. `og:type`, `og:locale`, `article:*`

- `og:locale` = `is_IS` (og `en_GB`/`en_US` á `/en`).
- Fréttir: `og:type=article`, `article:published_time`, `article:modified_time`.

### 5. `llms.txt`

Birta `/llms.txt` (route handler eða static skrá). Drög í [llms.txt](llms.txt). Betra er að búa hana til sjálfkrafa úr page-trénu (yfirsíður + vinsælustu þjónustusíður með meta.description) svo hún úreldist ekki. Valfrjálst: `/llms-full.txt` með markdown-texta helstu síðna.

### 6. Sitemap

- `lastmod` úr `updatedAt` hvers skjals (ekki sama tíma á öllum).
- Sleppa `noindex` síðum og `placeholder` síðum sem vísa út af vefnum.

### 7. Annað

- Tryggja að mikilvægt efni sé í HTML við fyrstu hleðslu (server render), ekki aðeins hlaðið með JavaScript. Mállíkanaskriðlar keyra oft ekki JavaScript.
- Ekki nota `nosnippet`/`max-snippet:0` nema í sérstökum tilvikum; það útilokar síður úr AI Overviews.
- Core Web Vitals: myndir með `width/height`, `loading="lazy"` utan fyrsta skjás, WebP/AVIF.
