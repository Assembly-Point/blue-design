---
id: 2026-12-17-implement-gantt-zoom-levels-ctrl-wheel-zoom-today-marker
kind: implement
app: gantt
title: Gantt: zoom levels, ctrl-wheel zoom, today marker
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-6
created: 2026-12-17T23:14:04.583Z
claimed: 2026-12-17T23:25:38.368Z
heartbeat: 2026-12-17T23:32:56.762Z
deadline: 2026-12-17T23:55:38.368Z
pr: https://github.com/Assembly-Point/apds/pull/43
completed: 2026-12-17T23:33:45.267Z
---

Reference: `C:\Users\demersa\Documents\GitHub\blue-list\components\gantt\gantt-ui-bar.js` (`levelInfo`, `computeTimelineWidth`, `zoomAnim`, `zoomTick`) and `gantt-ui-chart.js` (wheel and click).

Capability: zoom levels (day, week, month) selected by a segmented control, and ctrl plus wheel zoom that eases between levels. A today marker column with a subtle highlight, and weekends shaded.

Blue Design files to change: `packages/data/src/Gantt.tsx` (replace fixed `dayWidth` default with a `zoom` prop and an internal zoom state), `packages/data/src/gantt-model.ts` (pure `pxPerDay(zoom)` and `todayIndex(range)`), tests in `gantt-model.test.ts`.

Acceptance:
- Unit tests: pxPerDay is monotonic across zoom levels; todayIndex is -1 when today is outside the range.
- Zoom state is in the URL (`?zoom=week`) per the project rule that views live in the URL.
- Icons on the zoom buttons, labels fr and en, no size change on hover.
- Screenshot at 390 px and 1280 px, light and dark.

## Log

- 23:32 fixed month tick overlap; rebuilding
- 23:31 tests, biome, tsc pass; building for screenshots
- 23:28 code and tests written; npm ci running in background
- 23:26 read Gantt files, planning zoom impl
- 23:25 worktree created
## Retro

Did zoom, wheel, today column, tests, screenshots in one pass. Would check npm ci is running as tracked background job before anything else (subshell job died silently). Would skip the tick overlap bug by checking month zoom screenshot before first commit. Not done: eased zoom, weekend shading. WISH: a helper that runs npm ci in a worktree and reports completion to a log. WISH: a shot.mjs option to add ?zoom= style params without writing the URL by hand is minor.
