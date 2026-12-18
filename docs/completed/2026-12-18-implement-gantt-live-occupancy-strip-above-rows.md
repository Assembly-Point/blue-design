---
id: 2026-12-18-implement-gantt-live-occupancy-strip-above-rows
kind: implement
app: gantt
title: Gantt live occupancy strip above rows
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-57
created: 2026-12-18T00:38:15.589Z
claimed: 2026-12-18T02:52:12.555Z
heartbeat: 2026-12-18T02:55:19.957Z
deadline: 2026-12-18T03:22:12.555Z
pr: https://github.com/Assembly-Point/apds/pull/124
completed: 2026-12-18T02:57:26.558Z
---

# Gantt live occupancy strip

Gap: Phototech draws a flame strip above its pipeline rows showing how many items run at once across the visible window (renderPipelineFlame in vvd-photo-metadata/src/vvd_photo/web/static/app.js, ~line 5967). APDS Gantt has no concurrency view.

Change: packages/data/src/gantt-model.ts add a pure function occupancy(bars, rangeStart, bucketCount) returning counts per bucket; packages/data/src/Gantt.tsx draw a strip of bars above the rows using the same x-scale as the timeline. Hidden when there are no bars.

Acceptance:
- gantt-model.test.ts: occupancy of two overlapping bars gives 2 in the overlap buckets and 1 outside, and 0 with no bars. Assert values, not markup.
- screenshot of https://alderoberge.com/design/demo/data (light and dark) shows the strip aligned to the bars (store in tmp/).
- biome check; French label via catalog key.

## Log

- 02:55 tests+biome+check ok; building
- 02:54 occupancy fn, strip, toggle, keys written; running tests
- 02:53 read Gantt.tsx, gantt-model, catalog; writing occupancy()
- 02:52 worktree apds-occupancy created, npm ci started
## Retro

Did it in ~25 min. Would drop the extra Gantt.test cases and proof by hand next time. WISH: shot.mjs --click-text should try fr and en labels; a build+serve+shots one-liner.
