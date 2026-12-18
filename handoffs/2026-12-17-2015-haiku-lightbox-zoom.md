# Lightbox with zoom for diagrams
## Asked
Task "Lightbox with zoom for diagrams" (apds-parity task 2026-12-17-implement-lightbox-with-zoom-for-diagrams): zoom (wheel, pinch, double click), pan, keys (arrows, Escape, +/-), focus trap, fr/en labels, icons on every button.

## Plan
- [x] zoom-model.ts + tests
- [x] Lightbox.tsx on Dialog (wide prop, onKeyDown prop added to Dialog)
- [x] catalog keys fr/en, index exports
- [x] demo page /design/demo/lightbox (routes.tsx, routes.mjs, demoPages.ts, i18n)
- [x] build, browser proof (open, + +, arrows, wheel, drag, double click, Escape), 390 and 1280, light and dark
- [ ] PR, ship task

## Decisions
- Arrow keys pan the image (no gallery: one image per lightbox).
- Focus: native dialog focus trap; initial focus on the header close button; focus returns to the trigger.
- Viewport is role="img" (not focusable): keys work from the toolbar and the popup.
- Dialog gained `wide` and `onKeyDown` props, so keys work from header and footer buttons too.

## Files touched
- packages/ui/src/zoom-model.ts, zoom-model.test.ts, Lightbox.tsx, Lightbox.test.tsx, Dialog.tsx, catalog.ts, index.ts
- apps/site/src/demo/LightboxDemo.tsx, demo/routes.tsx, demoPages.ts, i18n.ts
- scripts/routes.mjs, CHANGELOG.md

## Changelog line
Enlarged images open in a lightbox with zoom: mouse wheel, double click, pinch and drag, + - 0 and arrow keys, Escape to close.
  fr: Les images agrandies s’ouvrent dans une visionneuse avec zoom : molette, double-clic, pincement et glissement, touches + - 0 et flèches, Échap pour fermer.

## Retro
Duration: about 1 h; Verified how: vitest (zoom-model, Lightbox, Dialog), tsc, check.mjs, biome, Playwright proof script; Wasted time on: shot.mjs clicks before hydration (no-op), needed a Playwright script with a readiness wait; Faster next time: wait for hydration in shot.mjs (waitForFunction on a post-hydration element) before --click-text; Perfect? no; Follow-up: pinch on a real touch device not run (only mouse pointer simulation).
