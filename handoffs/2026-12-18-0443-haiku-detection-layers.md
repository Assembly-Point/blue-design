# Detection-layer boxes on the image viewer (impl-79)
## Asked
Task 2026-12-18-implement-detection-layer-toggles (parity loop, phototech-viewer): Visages, Choses, OCR layers with toggles and boxes on the photo.

## Plan
- [x] Check PR #87: toggles and counts already merged in packages/data/src/ImageViewer.tsx; boxes on the photo were missing.
- [x] Add LayerBox, clampBox, visibleBoxes in packages/data/src/image-view-model.ts (task named Lightbox.tsx; the viewer lives in packages/data, so the overlay goes there).
- [x] Render boxes inside the transformed wrapper so they rotate and zoom with the photo.
- [x] Demo sample boxes in apps/site/src/demo/ImageViewerDemo.tsx.
- [x] Vitest, biome.
- [ ] tsc, scripts/check.mjs, check-layers, shots, PR.

## Decisions
- Boxes are plain fractions (0..1), clamped; no new i18n strings (layer labels already come from the catalog).
- Overlay uses the existing `border-acc` token, no hardcoded colour.

## Files touched
- packages/data/src/image-view-model.ts, image-view-model.test.ts, ImageViewer.tsx, index.ts
- apps/site/src/demo/ImageViewerDemo.tsx
- CHANGELOG.md

## Changelog line
The image viewer draws each detection layer as boxes on the photo while its checkbox is on, and the boxes turn with the photo when it is rotated or zoomed.
  fr: La visionneuse d’images dessine chaque couche de détection en cadres sur la photo tant que sa case est cochée; les cadres suivent la photo quand on la tourne ou la zoome.

## Retro
Duration: ~25 min; Verified how: vitest model tests (11 pass), biome; Wasted time on: task pointed at Lightbox.tsx, the real viewer is in packages/data; Faster next time: name the file the component is in; Perfect? no; Follow-up: component-level test for checkbox -> box count not written (no jsdom render harness used).
