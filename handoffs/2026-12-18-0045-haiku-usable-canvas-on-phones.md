# Usable node graph canvas on phones (task usable-canvas-on-phones)
## Asked
Parity task from apds-parity: at 390 px, /design/demo/graph must have a tall canvas (60vh), readable titles at fit zoom, pinch and one-finger pan. Footer overlap belongs to impl-25, not touched.

## Plan
- [x] worktree agent/usable-canvas-on-phones, npm ci
- [x] fitZoom: small graphs (<=12 nodes) fit at title zoom or closer
- [x] canvasHeight hook: 60 percent of window height, min 420
- [x] nodeTitle: titles cut with ellipsis and kept at 12 px on screen below 100 percent
- [x] tests, screenshots 390 light/dark and 1280 light
- [ ] PR, ship task

## Decisions
- Title floor at 0.45 (the title threshold) only for small graphs; 100-node graphs still fit to the viewport at dot level.
- Pinch and drag already in ZoomPan (touch-action none when zoomed); not changed.

## Files touched
- packages/charts/src/graphModel.ts, graphModel.test.ts
- packages/charts/src/nodeTitle.ts, nodeTitle.test.ts (new)
- packages/charts/src/NodeEditor.tsx (title text only)
- apps/site/src/demo/canvasHeight.ts, canvasHeight.test.ts (new), GraphDemo.tsx
- CHANGELOG.md

## Changelog line
Node graphs on phones: taller canvas, titles visible at fit, readable when zoomed out.

## Retro
- Duration: about 25 min.
- Verified how: vitest (charts, demo), tsc full, scripts/check.mjs, screenshots at 390 and 1280.
- Wasted time on: a PowerShell note with a semicolon broke the heartbeat command; the serve PID from Start-Process never started.
- Faster next time: start the static server with Bash, not Start-Process npx.
- Perfect? no. Not verified: real touch pinch and one-finger pan (needs a device or touch emulation).
- WISH: a shot.mjs flag that waits for a fixed port to answer before shooting.
