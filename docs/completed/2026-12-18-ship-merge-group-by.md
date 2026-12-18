---
id: 2026-12-18-ship-merge-group-by
kind: ship
app: data
title: merge group-by
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: impl-34
created: 2026-12-18T01:05:25.862Z
claimed: 2026-12-18T01:16:49.851Z
heartbeat: 2026-12-18T01:19:35.754Z
deadline: 2026-12-18T01:36:49.851Z
pr: https://github.com/Assembly-Point/apds/pull/78
completed: 2026-12-18T01:26:11.044Z
---

PR https://github.com/Assembly-Point/apds/pull/78, branch agent/group-by, worktree C:\Users\demersa\Documents\GitHub\blue-design-group-by. Visual proof missing: LedgerDemo not mounted on any route.


## HOLD (orchestrator)
Do NOT merge until visual proof exists: LedgerDemo (the DataTable demo) is not mounted on any built route. Mount a demo route with a realistic table (at least 30 rows, 4 columns, group-by on a categorical column), add it to scripts/routes.mjs and the demo index, screenshot 1280 and 390 light and dark with the group-by picker opened (shot.mjs --click-text), look at it, push to the PR branch, then merge on green CI and verify live.

## Log

- 01:19 rebased on main (kept both job queue + grouped table), pushed, waiting CI
- 01:17 added grouped DataTable section to demo/data (36 rows, 4 cols, status/owner groups); tsc running
- 01:17 reading LedgerDemo and DataTable groupBy
## Retro

Merged #78 with proof. Branch had a rebase conflict with the job-queue section in demo/data: kept both. Someone merged origin/main into agent/group-by in the same worktree during my rebase (commit 825be84); I kept it and pushed fast-forward. Live verified at /design/demo/data. Not fixed: mobile shows only 2 of 4 columns in the 390 table (horizontal scroll not obvious). WISH: a taskq note that the worktree is shared while a ship task runs, and a shot.mjs --eval that waits for lazy routes.
