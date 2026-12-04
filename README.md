# seo-structure

SEO reglur, síðuyfirlit og afrit af efni vefsins [reykjanesbaer.is](https://www.reykjanesbaer.is).

- **[SEO reglur](reglur/seo-reglur.md)**: hvernig SEO titill, lýsing og mynd eru skrifuð, og hvernig efni er byggt upp fyrir Google og AI-leit (ChatGPT, Claude, AI Overviews).
- **[Yfirlit yfir allar síður](docs/sidur.md)** ([CSV fyrir Excel](docs/sidur.csv)).
- **[Sjálfvirk SEO úttekt](docs/seo-uttekt.md)**.
- **[Núverandi staða](greining/nuverandi-stada.md)** og **[tillögur](tillogur/)**.
- **[Tæknilegar tillögur fyrir forritara](reglur/taeknilegar-tillogur.md)**.
- **[Afrit](backup/)** af öllu birtu efni úr Payload CMS í JSON og markdown.
- Leiðbeiningar fyrir mállíkön: [AGENTS.md](AGENTS.md).

## Uppfæra afrit og yfirlit

Sjálfvirkt alla mánudaga kl. 06:00 (GitHub Action [export.yml](.github/workflows/export.yml)), eða handvirkt undir *Actions → Afrit úr Payload → Run workflow*. Einnig hægt að keyra:

```bash
node scripts/export.mjs   # Node 20+, engar dependencies
```
