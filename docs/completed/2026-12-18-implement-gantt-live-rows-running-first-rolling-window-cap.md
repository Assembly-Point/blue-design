---
id: 2026-12-18-implement-gantt-live-rows-running-first-rolling-window-cap
kind: implement
app: gantt
title: Gantt live rows: running first, rolling window, capped history
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-109
created: 2026-12-18T00:38:16.170Z
claimed: 2026-12-18T06:55:28.087Z
heartbeat: 2026-12-18T07:03:14.955Z
deadline: 2026-12-18T07:25:28.087Z
pr: https://github.com/Assembly-Point/apds/pull/207
completed: 2026-12-18T07:06:28.483Z
---

# Gantt live rows: running first, rolling window, capped history

Gap: Phototech sorts live rows first, then by most recent activity, keeps only a few waiting rows, caps the total, and draws a rolling window ending in a "maintenant" tick (renderPipelineChart in vvd-photo-metadata/src/vvd_photo/web/static/app.js ~5967-6020; ticks in initPipelineChart ~5791). APDS Gantt keeps a static list.

Change: packages/data/src/gantt-model.ts add pure sortLiveRows(tasks, now) (running first, then latest end) and capRows(rows, max, keepWaiting). Gantt.tsx accepts an optional window {start, end} and shows the ruler tick "maintenant" at the end.

Acceptance:
- gantt-model.test.ts asserts the order and the cap on a fixture of 10 tasks (values, not text).
- demo at https://alderoberge.com/design/demo/data shows the live order when a task is marked running (store screenshot in tmp/).
- biome check; French strings via catalog keys ("maintenant").

## Log

- 07:03 proof retry; probing show-more control
- 07:02 proof: built, shots taken; tuning finishedLimit 2 to show the control; rebuilding
- 06:58 model+tests+Gantt live prop written; running checks
## Retro

Wasted time on: node -e shell scripts mangled UTF-8 and control bytes; use Write for scripts. Button hidden in demo until finishedLimit=0; check the render test first. Would do: write the render test before the proof shots. WISH: a taskq proof helper that prints the button list of a route.
