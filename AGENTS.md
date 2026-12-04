# Leiðbeiningar fyrir mállíkön (AGENTS.md)

> English summary: This repo holds the SEO rules, page inventory and a content backup for www.reykjanesbaer.is (Payload CMS, Icelandic only). Before writing or changing any SEO field, read `reglur/seo-reglur.md` and `reglur/seo-rules.json` and follow them exactly. Always save CMS changes as drafts; never publish unless the human explicitly asks. Reply to the team in Icelandic.

## Hvað er hér

| Slóð | Innihald |
|---|---|
| `reglur/seo-reglur.md` | **SEO reglurnar.** Lesið þetta fyrst. |
| `reglur/seo-rules.json` | Sömu reglur á vélrænu formi (lengdarmörk, skylda, verklag). |
| `reglur/taeknilegar-tillogur.md` | Tillögur til forritara (JSON-LD, og:image, llms.txt). |
| `reglur/llms.txt` | Drög að `/llms.txt` fyrir vefinn. |
| `greining/` | Greiningar á stöðu vefsins. |
| `tillogur/` | Tillögur að breytingum á SEO-reitum, ein skrá á lotu. |
| `docs/sidur.md`, `.csv`, `.json` | Yfirlit yfir allar síður (id, slóð, SEO-reitir, staða). Sjálfvirkt. |
| `docs/seo-uttekt.md` | Sjálfvirk úttekt allra síðna gegn reglunum. |
| `backup/json/` | Hrátt JSON afrit af öllum söfnum í Payload (birt efni). |
| `backup/markdown/` | Lesanlegur texti síðna, frétta og viðburða. |
| `scripts/export.mjs` | Býr til `backup/` og `docs/`. Keyrt vikulega af GitHub Action. |

## Verklag þegar SEO-reitir eru skrifaðir

1. Lesið efni síðunnar (`backup/markdown/pages/...` eða í CMS) svo titill og lýsing passi nákvæmlega við efnið. Ekki giska á staðreyndir.
2. Skrifið `meta.title` (15–45 stafir, vefurinn bætir „ - Reykjanesbær“ við) og `meta.description` (120–155 stafir) samkvæmt reglum.
3. Athugið að titillinn sé einstakur: leitið í `docs/sidur.json`.
4. Skráið tillögurnar í `tillogur/ÁÁÁÁ-MM-lýsing.md` (núverandi gildi og tillaga, með lengd).
5. Í Payload CMS: `updatePages` með `id`, aðeins `meta`, og **`draft: true`**. Aldrei `_status: "published"` nema manneskja biðji um það.
6. Aldrei breyta `title`, `slug`, `parentField` eða `noindex` án skýrs samþykkis. Breyting á þeim færir slóðir strax, líka í drögum.

## Aðgangur

- Payload CMS: https://reykjanesbaer.payload.is (admin: `/admin/collections/pages/<id>`). Opið lestrar-API: `https://reykjanesbaer.payload.is/api/<collection>?locale=is` (birt efni).
- Aðalvefur (tenant `69c408ff576900494461aa30`): https://www.reykjanesbaer.is
- Bókasafn (tenant `6af1e82989ab3e6593629876`): https://reykjanesbaer-bokasafn.vercel.app
