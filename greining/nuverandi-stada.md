# Núverandi staða SEO á reykjanesbaer.is

Úttekt 4. desember 2026 á Payload CMS (opna API-ið og MCP) og lifandi vef.

## Hvernig SEO hefur verið sett inn hingað til

- SEO-reitir (`meta.title`, `meta.description`) eru fylltir á **22 af 264** birtum síðum. Engar fréttir eða viðburðir hafa SEO-reiti.
- Aðeins **ein** síða (Völlur) hefur deilimynd (`meta.image`).
- Mynstrið sem hefur verið notað á nýrri síðum: `Heiti | Skýring í Reykjanesbæ` í titli og lýsing sem byrjar á „Skoðaðu…“ / „Kynntu þér…“, um 120–135 stafir. Það er gott mynstur, en:
  - vefurinn bætir sjálfur „ - Reykjanesbær“ við titilinn, svo titlar urðu 65–75 stafir og „Reykjanesbær“ kom tvisvar;
  - á eldri síðum er titillinn bara heiti síðunnar og lýsingin fyrsta setning textans, stundum klippt eða með bili aftast;
  - ein síða (Asparlaut) var með SEO-reiti annarrar síðu (Drekadals).

## Lifandi vefur (tæknilegt)

| Atriði | Staða |
|---|---|
| `<title>`, description, canonical, Open Graph, Twitter | Til staðar ✓ |
| `robots.txt` og `sitemap.xml` | Til staðar, leyfir alla skriðla ✓ |
| JSON-LD structured data | Vantar |
| `og:image` | Upprunaleg skrá notuð (35 MB á Velli) |
| `llms.txt` | Vantar (404) |
| `/en` | Skilar íslenskri forsíðu en sitemap merkir hana sem `hreflang="en"` |

## Önnur vandamál sem fundust

1. **Prufusíður eru opnar og í leit**: `/test`, `/test-2-sida`, `/test-landing-page`, `/test-placeholder-redirect`, `/skolathjonusta-copy`, `/takk-fyrir`, `/takk-fyrir-1`, `/sagnatroll-1`, `/heilsuvika` o.fl. eru birtar sem efstu síður. Þær ættu að fá `noindex` (eða vera afbirtar).
2. **Slóðir fjármálasíðna passa ekki við brauðmola**: Síður undir Fjármál (Gjaldskrá 2026, Fjárhagsáætlun, Opið bókhald, Útboð, Reikningagátt) eru á `/reykjanesbaer/fjarmal/...` en brauðmolarnir og foreldrið eru `/stjornsysla/fjarmal`. `/stjornsysla/fjarmal/gjaldskra-2026` skilar 404. Líklega var foreldrið fært án þess að slóðir barna væru endurreiknaðar. Þarf að laga í CMS og setja 301 tilvísanir.
3. **Margar reglusíður eru á efsta stigi** (`/reglur-um-...`) í stað þess að vera undir viðeigandi málaflokki. Það veikir uppbyggingu vefsins og brauðmola.
4. **Slug með innsláttarvillu**: `/erindisbrefi-samtaka-hopsins`.
5. **Heiti í hástöfum**: „REGLUR Reykjanesbæjar um félagslegt leiguhúsnæði“ (tvöfalt bil og hástafir).

Sjálfvirk úttekt allra síðna: [docs/seo-uttekt.md](../docs/seo-uttekt.md) (uppfærist með `scripts/export.mjs`).
