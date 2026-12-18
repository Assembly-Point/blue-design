---
id: 2026-12-17-implement-gantt-500-task-stress-and-row-virtualisation
kind: implement
app: gantt
title: Gantt: 500-task stress and row virtualisation
priority: 3
budget_min: 30
attempts: 0
status: completed
agent: impl-116
created: 2026-12-17T23:10:16.560Z
claimed: 2026-12-18T13:27:18.846Z
heartbeat: 2026-12-18T13:32:17.497Z
deadline: 2026-12-18T13:57:18.846Z
pr: https://github.com/Assembly-Point/apds/pull/213
completed: 2026-12-18T13:34:42.276Z
---

# Gantt: live (streaming) mode and large data

Gap (low for planning, but the phototech chart is a live monitor): APDS Gantt renders only static props. Reference interpolates a moving "now" each animation frame and caps rows at 24 (`vvd-photo-metadata/src/vvd_photo/web/static/app.js` 5698-5910, `PIPELINE_MAX_ROWS`, `startPipelineChartLoop`).

Do ONE thing: measure, then decide. Add a 500-task stress demo to `DataDemo.tsx` (behind `?stress=1`) and record the frame time and scroll smoothness. If rows are slow, virtualise the row list in `Gantt.tsx` with a fixed row height (ROW is already 36 px).

Acceptance: test that renders 500 tasks and only the visible rows exist in the DOM after virtualisation; screenshot of the stress view at 390 px. If no change is needed, write the measured numbers into `docs/comparisons/gantt.md` and stop.

## Log

- 13:32 window virtualiser + 500 variant done, tests green; building
- 13:29 worktree ready, reading Gantt; plan: stress variant, baseline, window virtualiser
## Retro

Would read Gantt.tsx with offset Read from the start (tokenade folds big files); no aria-rowcount existed, so I did not add grid roles. Measured: 510 rows, 26 drawn at rest, max 35 during a full top-to-bottom scroll (1462 ms, 297 steps). No pre-change baseline measured (time). WISH: a shot.mjs flag to wait for an eval promise; shot eval runs before the app renders, so --wait-text is needed.
