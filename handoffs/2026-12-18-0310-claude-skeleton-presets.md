# Skeleton presets: grid, form, detail

## Asked

Alex (APDS thread "Align skeletons and UX with sibling projects"): compare our skeleton module with storage and vvd-photo-metadata, improve where theirs is better.

## Plan

- [x] Compare: storage (apps/web/src/ui/loading.css) has grid, detail, form and button shapes; we have text, avatar, card, list, table, page
- [x] Add SkeletonGrid, SkeletonDetail, SkeletonForm presets (SkeletonPresets.tsx), export them from index.ts
- [x] Show them in SkeletonGallery
- [x] Outcome test: each preset renders its labelled status region and the requested number of items
- [x] npm run check (run below), PR, CI green, merge

## Decisions

- Presets only draw shapes (same rule as the others); no new i18n strings, they reuse Ui.Skeleton.Loading.Label.
- Left out storage's delayed "quiet for quick loads" reveal: the brief asks for no blank screens, and a delay would create one.
- Themes, density and shortcuts already exist in APDS (10 skins, custom colours, yellow filter, comfortable/compact density, ShortcutPanels); no sibling palette is missing, so no theme PR.

## Files touched

- packages/ui/src/SkeletonPresets.tsx, SkeletonPresets.test.tsx (new), SkeletonGallery.tsx, index.ts
- CHANGELOG.md

## Changelog line

Skeleton placeholders for grids of tiles, forms and detail pages are ready for views that load those shapes.
  fr: Des squelettes de chargement pour les grilles de vignettes, les formulaires et les pages de détail sont disponibles pour les vues qui chargent ces mises en page.

## Retro

Duration: about 20 min. Verified how: vitest (presets and loadPhase, 10 tests), npm run typecheck, biome on packages/ui. Wasted time on: none. Faster next time: run vitest on single files first. Perfect? no; no screenshot yet at phone/dark width; ran no browser check. Follow-up: visual check of the gallery at 390 px and dark mode.
