---
id: 2026-12-18-ship-merge-job-queue
kind: ship
app: phototech-live
title: merge job-queue
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: impl-34
created: 2026-12-18T01:05:20.865Z
claimed: 2026-12-18T01:06:12.872Z
heartbeat: 2026-12-18T01:11:22.458Z
deadline: 2026-12-18T01:26:12.872Z
pr: https://github.com/Assembly-Point/apds/pull/77
completed: 2026-12-18T01:16:49.636Z
---

PR https://github.com/Assembly-Point/apds/pull/77, branch agent/job-queue, worktree C:/Users/demersa/Documents/GitHub/blue-design-job-queue. Route: /design/builder, palette entry Panel, variant job-queue-panel. Visual proof not done.


## HOLD (orchestrator)
Do NOT merge until visual proof exists: the author saw the builder draw the component as an empty box. Make sure the JobQueue panel renders with sample data on a demo route (add it to the Data demo page /design/demo/data or its own route in scripts/routes.mjs), screenshot 1280 and 390 light and dark, look at it, fix the builder palette preview so it is not empty (give the variant default props with sample jobs). Push the fix to the PR branch, then merge on green CI and verify live.

## Log

- 01:11 pushed bfe4d8d, waiting on CI run 50198926025
- 01:10 proof shots: demo/data + builder Panel renders; taking 390 light, 1280 dark
- 01:07 added JobQueue section to demo/data + 6th seed job; building
- 01:06 worktree ok, reading routes and builder palette
## Retro

Merged #77 after proof: demo section on /design/demo/data, 6 sample jobs, builder Panel renders with sample props (no empty box on current main). Live verified. Not fixed: narrow canvas stacks the 4 stat tiles (grid is viewport-based, not container-based); mobile Queue row truncates 'Index metadata' to 'Index met...' (Queue.tsx, shared). OPEN. WISH: a shot.mjs --eval that waits for a lazy route element (--wait-text exists, good); a taskq show that prints the HOLD only; an alias to run npm ci in the worktree.
