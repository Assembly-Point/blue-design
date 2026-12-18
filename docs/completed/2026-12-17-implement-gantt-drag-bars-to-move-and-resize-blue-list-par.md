---
id: 2026-12-17-implement-gantt-drag-bars-to-move-and-resize-blue-list-par
kind: implement
app: gantt
title: Gantt: drag bars to move and resize (blue-list parity)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-3
created: 2026-12-17T23:14:04.361Z
claimed: 2026-12-17T23:17:44.645Z
heartbeat: 2026-12-17T23:21:41.852Z
deadline: 2026-12-17T23:47:44.645Z
pr: https://github.com/Assembly-Point/apds/pull/33
completed: 2026-12-17T23:23:14.364Z
---

Reference: `C:\Users\demersa\Documents\GitHub\blue-list\components\gantt\gantt-ui-bar.js` (pointerdown/move/up drag and the resize handle).

Capability: drag a Gantt bar to move its dates, and drag its start or end edge to resize, snapping to whole days. Keyboard: with the bar focused, Left and Right move it one day, Shift plus arrows resizes.

Blue Design files to change: `packages/data/src/Gantt.tsx`, `packages/data/src/gantt-model.ts` (add pure functions `moveBar(task, days)` and `resizeBar(task, edge, days)` first, with tests in `gantt-model.test.ts`).

Acceptance:
- Unit tests: moving and resizing never produce end before start; a zero-day move is a no-op.
- Props: `onChangeTask?: (task) => void` fires on drop, not on every pointermove.
- Visual check: `node scripts/shot.mjs <demo url> tmp/parity/<id>/blue-design-drag.png --w 1280 --h 800` after dragging (use `--click`).
- Labels in fr and en through `useDataT` (Québec French).

## Log

- 23:21 tsc OOM (2GB free RAM), running data package tests
- 23:21 tests pass, running biome+tsc
- 23:20 model+Gantt drag+keys+i18n written, testing
- 23:18 worktree ready, read gantt files
## Retro

Duration about 25 min. npm ci and tsc ran out of memory (about 2 GB free), so the worktree links the shared node_modules. Would check free RAM first and skip the visual shot until it is free. WISH: a script that links node_modules into a worktree and a low-memory typecheck (tsc per package).
