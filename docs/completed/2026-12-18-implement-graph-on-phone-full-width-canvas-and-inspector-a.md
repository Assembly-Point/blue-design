---
id: 2026-12-18-implement-graph-on-phone-full-width-canvas-and-inspector-a
kind: implement
app: node-editor
title: Graph on phone: full-width canvas and inspector as a bottom sheet
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-53
created: 2026-12-18T02:10:45.551Z
claimed: 2026-12-18T02:20:28.683Z
heartbeat: 2026-12-18T02:27:58.437Z
deadline: 2026-12-18T02:50:28.683Z
pr: https://github.com/Assembly-Point/apds/pull/112
completed: 2026-12-18T02:29:18.303Z
---

# Graph on phone: full-width canvas and inspector as a bottom sheet

Source: docs/comparisons/node-rescout-3.md, gap 2 (high). Reference: Auto Subs studio (`autosubs-studio.js`); the reference phone is worse, so the bar is good phone UX, not the reference.

APDS files: `packages/charts/src/NodeEditor.tsx`, `packages/charts/src/NodeToolbar.tsx`, `apps/site/src/demo/GraphDemo.tsx`. Use `SplitPane` from @apds/ui for the stack breakpoint, per AGENTS.md (resizable sections stack on phones).

Problem at 390x800: canvas about 300 px tall, toolbar wraps to two rows of icon buttons, inspector sits below the fold, nodes cut off at the right edge.

Do:
- Below 768 px the canvas is at least 60vh tall and full width.
- Inspector opens as a bottom sheet over the canvas (Dialog-style, close button, actions on the right, 24 px gap rule), not a block below.
- Toolbar keeps icon buttons with labels in aria and title; overflow goes into one "more" menu.

Acceptance:
- Unit test on the sheet open and close state (outcome, not copy).
- `node scripts/shot.mjs https://alderoberge.com/design/demo/graph <out.png> --w 390 --h 800 --wait 1500` after deploy: canvas at least 60 percent of viewport height, a node visible fully, no horizontal scroll.
- Same at `--dark`.

## Log

- 02:27 390 sheet verified visually; 1280 shots, then PR
- 02:25 checks green, build ok, server 5191, shooting
- 02:23 NodeSheet.tsx written, wiring NodeEditor
- 02:20 worktree ready, reading files
## Retro

Would wire the Escape/close/focus test with a real node selection in a browser test next time. WISH: shot.mjs --click-text should accept an aria-label on SVG nodes; a demo flag to open a node in the inspector sheet.
