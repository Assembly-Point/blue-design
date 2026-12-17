# Add Inputs section with device demos

## Asked

Alex (voice): a component page called Inputs, the root of a sub-page for each input a computer can have (keyboard shown live, camera, microphone, and the others), reusing the camera and microphone pages that exist.

## Plan

- [x] Inputs root page at /demo/inputs with a card for each input
- [x] Keyboard (visual keys), mouse and trackpad (with wheel), touch and gestures (pinch, rotate), pen (pressure, tilt, eraser), gamepad, clipboard, sensors
- [x] Camera and microphone linked to their existing pages
- [x] Routes in demo/routes.tsx, scripts/routes.mjs, demo nav entry, fr/en strings
- [x] Lint, typecheck, unit tests, build, local screenshots, key and mouse checks
- [ ] PR, merge, deploy

## Decisions

- Pages live under /demo/inputs (the demo app is the test bed and already holds camera). Sub-pages are routes, not sidebar entries, so the demo folder does not grow by eight lines.
- Scroll and wheel are on the mouse page, and gestures are on the touch page, rather than one page each.
- Strings in their own catalog (apps/site/src/inputs/i18n.ts). The one key the sidebar needs is in the wiki catalog.

## Files touched

- apps/site/src/inputs/* (new: root, 7 input pages, shared frame, strings)
- apps/site/src/demo/routes.tsx, apps/site/src/demoPages.ts, apps/site/src/i18n.ts, scripts/routes.mjs
- CHANGELOG.md

## Changelog line

New Inputs page in the demo: a live keyboard, mouse and trackpad, touch and pinch, pen pressure, gamepad, clipboard and device sensors, with the camera and microphone linked.
  fr: Nouvelle page Entrées dans la démo : clavier, souris et pavé tactile, tactile et pincement, pression du stylet, manette, presse-papiers et capteurs de l’appareil, avec la caméra et le micro reliés.

## Retro

Duration: about 45 min; Verified how: tsc, biome, vitest (site and i18n), build, screenshots at 1280 and 375 px, Playwright key, mouse, wheel and gamepad checks; Wasted time on: Playwright needed a CJS require from /tmp; Faster next time: keep the catalog separate from the start; Perfect? no; Follow-up: real-device check of pen, touch and sensors (not available in this container); keyboard strip scrolls sideways on phones.
