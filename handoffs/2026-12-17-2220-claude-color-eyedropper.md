# Colour picker: eyedropper and recent colours

## Asked
Parity task 2026-12-18-implement-colour-picker-eyedropper-and-recent-colours (impl-65): eyedropper and recent colours in packages/ui ColorPicker, proof on the demo page.

## Plan
- [x] worktree agent/color-eyedropper, npm ci
- [x] recents store (registerKey prefix, one entry per picker id, max 8)
- [x] EyeDropper behind feature detection
- [x] i18n fr and en
- [x] tests (11 pass), tsc, biome, check.mjs, check-layers
- [x] demo section on /design/demo, 4 PNGs (1280 and 390, light and dark)

## Decisions
- Recents are recorded when the popover closes, and only if the user changed the colour in that opening (dragging does not fill the list).
- A picker without id keeps recents for the session only.
- The eyedropper button is hidden when window.EyeDropper is missing.

## Files touched
packages/ui/src/ColorPicker.tsx, ColorPicker.test.tsx, colorRecents.ts, colorRecents.test.ts, eyeDropper.ts, catalog.ts, apps/site/src/demo/{catalog.demos.ts,catalog.showcase.ts,Showcase.tsx,UiBasicsDemo.tsx}, CHANGELOG.md

## Changelog line
The colour picker gains an eyedropper and recent colours.

## Retro
- Duration: about 35 min.
- Verified how: vitest (11), tsc, biome, check.mjs, check-layers, 4 screenshots of the popover (not the recents row, which only shows after a pick).
- Wasted time on: the picker had no demo route at all; the proof needed a new demo section first.
- Faster next time: check that the component is on a demo page before claiming a visual proof.
- Perfect? no. Recents row not screenshotted after a pick.
- Follow-up: screenshot the recents row after a pick (shot.mjs --click on a swatch).
