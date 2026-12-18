# Lightbox: move around and zoom freely

## Asked
"Allow us to move around zoom etc" on /design/demo/lightbox.

## Plan
- [x] zoom-model: zoom around a point, pan limits that keep part of the image visible at any zoom, wheel speed for trackpad pinch
- [x] Lightbox: drag at any zoom, zoom toward cursor and pinch midpoint, double click toggles fit and 2.5x at the point, native non-passive wheel
- [x] tests for the new model functions
- [x] browser check (desktop and 390 px)

## Decisions
- Before: pan only when zoomed in, zoom always around the centre, so it felt stuck. Now the image can be dragged at any zoom until 64 px of it are left in view.
- Max zoom 5 to 8.
- No new on-screen text: the cursor (grab) says it can be moved.

## Files touched
- packages/ui/src/zoom-model.ts, zoom-model.test.ts, Lightbox.tsx
- CHANGELOG.md

## Changelog line
In the image lightbox you can drag the picture at any zoom, the wheel and pinch zoom toward the pointer, and double click zooms in on the spot.
  fr: Dans la visionneuse d’images, on peut déplacer l’image à tout niveau de zoom, la molette et le pincement zooment vers le pointeur, et le double-clic agrandit à l’endroit visé.

## Retro
Duration: about 25 min; Verified how: vitest packages/ui (103 pass), tsc, biome, Playwright script on built site at 1280 and 390 (drag at fit, wheel toward pointer, double click in and out, arrow); Wasted time on: welcome tour Skip redirects home, so the script must reload the page after it; Faster next time: set the tour-done flag before goto; Perfect? no; Follow-up: real touch pinch not run (mouse and wheel only), light mode not looked at
