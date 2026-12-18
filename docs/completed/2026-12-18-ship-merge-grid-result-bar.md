---
id: 2026-12-18-ship-merge-grid-result-bar
kind: ship
app: phototech-grid
title: merge grid-result-bar
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: impl-54
created: 2026-12-18T02:07:17.239Z
claimed: 2026-12-18T02:24:30.609Z
heartbeat: 2026-12-18T02:24:30.609Z
deadline: 2026-12-18T02:44:30.609Z
pr: https://github.com/Assembly-Point/apds/pull/117
completed: 2026-12-18T02:57:28.925Z
---

PR https://github.com/Assembly-Point/apds/pull/99, branch agent/grid-result-bar, worktree C:\Users\demersa\Documents\GitHub\apds-grid-result-bar. Proof route: https://alderoberge.com/design/demo/data (section Gallery / Galerie; local build /design/demo/data/ on port 4791). PNGs (not in git): C:\Users\demersa\Documents\GitHub\apds-grid-result-bar\tmp\grid-1280-light.png, grid-1280-light-grouped.png, grid-1280-dark.png, grid-390-light.png, grid-390-dark-grouped.png. Checks: vitest 153 pass, tsc clean, biome clean, check.mjs and check-layers ok.

## Log

- 02:23 released (attempt 1): PR 99 CI green on f7172fd, but 390px proof fails: search, Sort and Results/toggle row wrap onto two rows (grid-390-dark-grouped.png). Toolbar must be one row. Fix in CardGrid toolbar on agent/grid-result-bar, then re-ship. Not merged. Also the live /design/demo/data probe at 390 is blocked by the first-visit tour (Skip needed).
## Retro

Ship task named PR 99, already merged at 02:21 without the phone fix; fix went on a new PR 117. Worktree removal without --force wiped tracked files and the proof PNGs (copied to apds/tmp). WISH: shot.mjs should print the scroll position and taskq beat should work from the worker.
