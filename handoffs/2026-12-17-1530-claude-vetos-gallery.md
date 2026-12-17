# Vetos gallery

## Asked

Build apps/vetos (base /design/vetos/) and packages/variants: every component package exports `variants: VariantMeta[]`; the gallery shows them side by side with light/dark, skin, UI scale, language, viewport frames, Keep/Veto/Maybe plus comment, keyboard control, local plus Worker sync, progress, filters, summary, export, and the 22 cross-app decisions as yes/no cards.

## Plan

- [x] packages/variants: VariantMeta, registry, collectVariants (import.meta.glob), decisions logic, Zod schemas, tests
- [x] Worker: POST/GET /design/api/vetos, D1 migration 0100, one mount line in index.ts
- [x] apps/vetos: gallery, frames (iframe portal), toolbar, keyboard, summary, JSON/Markdown export, cross-app cards
- [x] Playwright smoke test e2e/vetos.spec.ts

## Decisions

- Each variant renders in a real iframe (portal) so media queries follow the frame width and fixed overlays (splash, dialogs) stay in the card. Package stylesheets are loaded by a glob in main.tsx.
- Tokens come from packages/tokens (data-mode, data-skin, data-scale on the frame root); skins and scales are imported from it.
- Pressing the same verdict twice clears it (undo, no dialog). Last write wins per id by updatedAt.
- Decision ids: `component/variantId` and `cross/NN`.

## Files touched

apps/vetos, packages/variants, worker/src/routes/vetos.ts, worker/migrations/0100_vetos.sql, worker/src/index.ts, worker/tsconfig.json, e2e/vetos.spec.ts, scripts/dev.mjs, scripts/build.mjs, vitest.config.ts

## Changelog line

Add a vetos gallery to compare every component variant and record keep, veto or maybe decisions.
fr: Ajout d’une galerie de vetos pour comparer les variantes de chaque composant et noter garder, veto ou peut-être.

## Retro

Duration: about 1 h; Verified how: vitest, tsc, biome, Playwright against a local wrangler dev, screenshots desktop and phone; Wasted time on: a fixed-position splash variant covering the page (fixed by the iframe); Faster next time: read packages/tokens first; Perfect? no; Follow-up: proposal text on the decisions page is English only; the Worker has no auth on /vetos.
