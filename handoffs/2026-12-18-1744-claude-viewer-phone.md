# Image viewer: phone toolbar and demo boxes

## Asked
Follow-up from PR #175 (queue task 2026-12-18-implement-image-viewer-toolbar-wraps-or-collapses-on-phone): (1) toolbar clips sideways at 390 px, 44 px targets, no horizontal scroll; (2) demo boxes sit on their objects, with a test that every box is inside the image.

## Plan
- [x] toolbar flex-wrap, buttons min 44 px
- [x] per-photo demo boxes (bee, leaf spots, berries)
- [x] vitest: boxes inside the image rect
- [x] checks, tsc, build, shots 390/768/1280, light/dark, fr

## Decisions
- Photo 1 (berries) has no bee and no spots, so those boxes now live on the photos that show them (bee, leaf). Berries stay on photo 1. Layer counts stay album-wide.
- Toolbar wraps to 3 rows at 390 instead of 2 or a KebabMenu: all 16 controls reachable, no overflow.

## Files touched
- packages/data/src/ImageViewer.tsx
- apps/site/src/demo/ImageViewerDemo.tsx
- apps/site/src/demo/imageViewerBoxes.ts (new)
- apps/site/src/demo/imageViewerBoxes.test.ts (new)
- CHANGELOG.md

## Changelog line
The image viewer toolbar wraps onto several rows on a phone instead of scrolling sideways, and its buttons are 44 px targets. The demo detection boxes now sit on the bee and the leaf spots of their own photos.
  fr: La barre d'outils de la visionneuse passe à la ligne sur téléphone au lieu de défiler de côté, et ses boutons font 44 px. Les cadres de détection de la démo sont maintenant posés sur l'abeille et les taches de la feuille de leur propre photo.

## Retro
Duration: about 25 min; Verified how: vitest 4 tests, tsc, build, shot.mjs at 390/768/1280 light and dark, fr 390, scrollWidth probe at 390 (326 vs 326); Wasted time on: shot.mjs discards eval results and scroll-to needs the viewer loaded, and the fieldset nth-child index starts at the legend; Faster next time: shot.mjs prints eval results; Perfect? no; Follow-up: layer checks (check-layers.mjs) already fails on main for automations, not from this change.
