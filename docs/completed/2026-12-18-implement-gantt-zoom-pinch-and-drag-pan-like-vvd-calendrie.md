---
id: 2026-12-18-implement-gantt-zoom-pinch-and-drag-pan-like-vvd-calendrie
kind: implement
app: data
title: Gantt zoom, pinch and drag pan like vvd-calendrier
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-20
created: 2026-12-18T00:15:06.469Z
claimed: 2026-12-18T00:23:40.092Z
heartbeat: 2026-12-18T00:28:43.322Z
deadline: 2026-12-18T00:53:40.092Z
pr: https://github.com/Assembly-Point/apds/pull/66
completed: 2026-12-18T00:32:38.981Z
---

Goal: Gantt in @blue-design/data gets wheel and pinch zoom, and mouse-drag pan from empty space, as the vvd-calendrier Gantt has.

Port from (read-only): C:\Users\demersa\Documents\GitHub\vvd-calendrier\public\calendar.js
- bindGanttZoom (line ~1107): wheel zoom anchored on the cursor, touch pinch zoom, clamped between fit width and a max day width.
- bindGanttPan (line ~1171): middle button always pans; left button pans only from empty space, not from bars or buttons; touch scrolls natively.
- ganttSpan (line ~332): bar placement in days, quarter-day snap when zoomed out.

Change in Blue Design:
- packages/data/src/Gantt.tsx: replace fixed dayWidth with state (dayWidth prop becomes the initial value). Keep the existing role="img" progress bars and aria-labels. Keep onSelectTask.
- packages/data/src/gantt-model.ts: pure helpers for zoom clamp and anchor math (no DOM), so they can be unit-tested.
- Add a test file packages/data/src/gantt-zoom.test.ts for the pure helpers: zoom in and out clamp, anchor keeps the day under the cursor fixed, fit width minimum.
- Add buttons zoom in, zoom out, fit (with icons, aria-label from t(), fr and en strings in the message files, never hardcoded).

Acceptance:
1. npx vitest run packages/data/src/gantt-zoom.test.ts passes, and gantt-model.test.ts still passes.
2. Screenshot of the Gantt demo route (see scripts/routes.mjs for the data route) at 1280 and 390 px, light and dark, showing zoomed in and zoomed out. Save in tmp/parity/<task-id>/blue-design-gantt-*.png.
3. Biome check on changed files. No em dashes.
Do not change the Gantt API props in a breaking way: callers pass tasks and onSelectTask only.

## Log

- 00:28 unit tests green; tsc + visual next
- 00:26 code written; running tests
- 00:24 read Gantt.tsx/model; writing zoom+pan helpers
- 00:23 worktree created
## Retro

Would check the port owner before screenshots; a stale build from another session was served on 5191. WISH: a tokenade-free way to read whole files (tokenade folded Gantt.tsx on Read). WISH: shot.mjs --click repeated for several clicks (zoom in then out).
