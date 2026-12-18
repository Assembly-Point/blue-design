---
id: 2026-12-18-ship-merge-button-fit
kind: ship
app: button-fit
title: merge button-fit
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-25
created: 2026-12-18T02:25:55.383Z
claimed: 2026-12-18T02:26:29.234Z
heartbeat: 2026-12-18T02:33:01.800Z
deadline: 2026-12-18T02:46:29.234Z
pr: https://github.com/Assembly-Point/apds/pull/109
completed: 2026-12-18T02:36:03.490Z
---

PR https://github.com/Assembly-Point/apds/pull/109, branch agent/button-fit, worktree C:\Users\demersa\Documents\GitHub\apds-button-fit

## Log

- 02:33 compared 6 routes x2 widths live vs branch: no button diffs; Copy stable; ui tests, check, layers, biome, tsc ok; CI pass; merging
## Retro

Merged as 21fb772 (PR #109 was already merged when I ran merge; not by me). CI 2m07s, Deploy success 1m41s. Compared live vs branch at 1280x900 and 390x800 light on /components, /settings/appearance, /demo/data, /demo/graph, /demo/pager, /roadmap via DOM box diff: 0 size/position diffs on matched buttons; 1 pre-existing crop ('Design' timeline label, same on both). Copy/Copied stays 95px after revert on both. Found, not caused by this PR: Pause/Resume toggle in /demo/data is not Button-based (no min-width), jumps 82->95->82 on live and branch. Post-deploy re-shoot of components, settings/appearance, demo/data: fine. Retro WISH: a taskq ship step that records the merged commit and deploy seconds; beat with a bare id needs the full task id (the short id failed with ENOENT). Set aside: live footer shows a0a5ba4, newer main head.
