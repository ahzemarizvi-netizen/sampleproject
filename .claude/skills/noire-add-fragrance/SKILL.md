---
name: noire-add-fragrance
description: Add a new fragrance (or change a bottle design) in the NOIRÉ store — catalogue data, procedural 3D bottle, regenerated product photography, sitemap and tests.
---

# Add a NOIRÉ fragrance

1. **Data** — append a `Product` to `src/data/products.ts`:
   - unique `id` = `slug` (kebab-case), `families` from `FragranceFamily`, `notes.top/heart/base`.
   - `sizes` with `priceCents` (integer USD cents).
   - `bottle`: `shape` (`monolith | orb | facet | column`), `liquid` hex, `glassTint` hex, `cap` (`gold | champagne | black-gold`). Light liquids automatically get a dark label.
2. **Sitemap** — add the slug to `PRODUCT_SLUGS` in `vite.config.ts`.
3. **Imagery** — add the slug to `slugs` in `scripts/render-assets.mjs`, then with `npm run dev` running:
   `node scripts/render-assets.mjs http://localhost:5173 <slug>`
   This writes `public/images/products/<slug>-{front,angle}-{600,1200}.webp`. Open one image to check the framing.
4. **New bottle shape?** Add a case in `getBottleParts()` (`src/three/models/bottleGeometry.ts`): body + liquid geometry, `bodyTop/bodyBottom`, label spec, cap spec. Keep the base near y = -1.1 (the `floor` prop aligns it).
5. **Tests** — counts in `tests/e2e/catalog.spec.ts` (filters, search, finder) depend on the catalogue; update them, then run the `noire-qa` skill.
