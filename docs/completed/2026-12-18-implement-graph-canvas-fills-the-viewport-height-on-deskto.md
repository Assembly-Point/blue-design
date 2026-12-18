---
id: 2026-12-18-implement-graph-canvas-fills-the-viewport-height-on-deskto
kind: implement
app: node-editor
title: Graph canvas fills the viewport height on desktop
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-51
created: 2026-12-18T02:10:45.393Z
claimed: 2026-12-18T02:11:21.684Z
heartbeat: 2026-12-18T02:15:50.689Z
deadline: 2026-12-18T02:41:21.684Z
pr: https://github.com/Assembly-Point/apds/pull/103
completed: 2026-12-18T02:16:44.885Z
---

# Graph canvas fills the viewport height on desktop

Source: docs/comparisons/node-rescout-3.md, gap 1 (high). Reference: Auto Subs studio, `vvd-photo-metadata/src/vvd_photo/web/static/autosubs-studio.js` (canvas fills the height left after the toolbar, dock under it).

APDS files: `packages/charts/src/NodeEditor.tsx` (canvas container and toolbar rows), `apps/site/src/demo/GraphDemo.tsx` (page layout), `packages/charts/src/NodeToolbar.tsx`.

Problem: at 1280x800 the canvas is about 270 px tall; the page header, two toolbar rows and the hint line take the rest.

Do:
- Canvas uses the remaining viewport height (flex column, min-height about 60vh on desktop), not a fixed px height.
- Toolbar fits on one row at 1280 or wraps only when needed.
- Shortcut hint moves into the canvas corner or under the toolbar, not above the canvas.

Acceptance:
- Vitest test on the layout helper if one is added; no test that only checks a sentence.
- `node scripts/shot.mjs https://alderoberge.com/design/demo/graph <out.png> --w 1280 --h 800 --wait 1500` after deploy: canvas occupies at least 55 percent of the viewport height; nodes readable at 100 percent zoom.
- Same shot with `--dark`.
- Light and dark, French and English labels unchanged in fr.

## Log

- 02:15 proof PNGs taken and viewed; running check, tsc
- 02:14 code done in canvasHeight.ts + GraphDemo; running tests
- 02:11 worktree created, npm ci started
## Retro

Would take the canvas height from the measured DOM on first try and add a shot.mjs measure flag to avoid guessing px. WISH: shot.mjs --measure <css> prints the bounding box; tokenade dedup hides repeated cat output, use expand-ref at once.
