# Image viewer toolbar and detection toggles
## Asked
Parity task 2026-12-17-implement-image-viewer-toolbar-and-detection-toggles (phototech reference, ref-editor-loaded.png): viewer toolbar and layer toggles with counts.

## Plan
- [x] model + tests (packages/data/src/image-view-model.ts)
- [x] ImageViewer shell and toolbar (packages/data/src/ImageViewer.tsx)
- [x] demo route /design/demo/image-viewer
- [x] screenshots light/dark at 1280, dark at 390
- [x] check, tsc, layers, biome

## Decisions
- Own shell in packages/data, not an extension of Lightbox (packages/ui): Lightbox keeps zoom internal and has no toolbar slot.
- Index and enabled layers are controlled; zoom, rotation, info, slideshow are local.
- Filmstrip not built (optional in task).

## Files touched
- packages/data/src/ImageViewer.tsx, image-view-model.ts, image-view-model.test.ts, catalog.ts, index.ts
- apps/site/src/demo/ImageViewerDemo.tsx, routes.tsx, demoPages.ts, i18n.ts, scripts/routes.mjs
- CHANGELOG.md

## Changelog line
The image viewer has a floating toolbar: ...

## Retro
Duration: ~30 min; Verified how: model tests, tsc, layers, biome, PNGs light/dark 1280 and dark 390 looked at, rotate key changes the frame; Wasted time on: claim task body and lead brief differed (Lightbox vs packages/data); Faster next time: read the task body first; Perfect? no (URL state for index not added, 390 toolbar wraps to 3 rows); Follow-up: wire index to URL.
