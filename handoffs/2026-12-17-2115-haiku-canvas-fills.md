# Graph canvas fills the viewport height on desktop
## Asked
Task `2026-12-18-implement-graph-canvas-fills-the-viewport-height-on-deskto` (parity loop, gap 1 of node-rescout-3): on /design/demo/graph at 1280 the canvas fills the height left under the toolbar, dock under it, min 480 px, one page scroll. Phone unchanged.

## Plan
- [x] canvasHeight.ts: fillCanvasHeight + desktop measurement hook
- [x] GraphDemo.tsx: card ref passed to the hook
- [x] tests for fillCanvasHeight
- [x] build, screenshots 1280x900 light/dark, 1280x700, 390 light/dark

## Decisions
- Desktop canvas = viewport - card top - toolbar chrome (120) - dock height - 40, floor 480. Phone (<768 px) keeps 60 percent share.
- Toolbar still wraps to two rows at 1280 (inspector column is narrow); not changed here.

## Files touched
- apps/site/src/demo/canvasHeight.ts, canvasHeight.test.ts, GraphDemo.tsx, CHANGELOG.md

## Changelog line
Canvas fills the desktop height above the dock (480 px min).

## Retro
- Duration: about 25 min. Verified how: vitest, check, check-layers, tsc, 5 shot.mjs PNGs viewed.
- Wasted time on: tokenade dedup hid the role files on repeat cat; had to expand-ref.
- Faster next time: a shot.mjs --eval that prints canvas rect would give numbers, not only pixels.
- Perfect? no. Follow-up: at 1280x900 the floor (480) wins, so the canvas is about 54 percent of the viewport; the header block above the card (about 190 px) is the real limit.
- WISH: shot.mjs --measure selector prints bounding box.
