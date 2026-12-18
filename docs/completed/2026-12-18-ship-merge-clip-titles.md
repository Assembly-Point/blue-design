---
id: 2026-12-18-ship-merge-clip-titles
kind: ship
app: node-editor
title: merge clip-titles
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-16
created: 2026-12-18T01:35:05.602Z
claimed: 2026-12-18T01:35:40.883Z
heartbeat: 2026-12-18T01:37:57.060Z
deadline: 2026-12-18T01:55:40.883Z
pr: 
completed: 2026-12-18T01:43:13.500Z
---

PR https://github.com/Assembly-Point/apds/pull/84, branch agent/clip-titles, worktree C:\Users\demersa\Documents\GitHub\apds-clip-titles. Route for proof: /design/demo/graph (shots in tmp/clip-*.png of the worktree).

## Log

## Retro

Merged PR 84 (squash, 3f29944 -> 860248c). CI 2m06s; Deploy run 50203212805 completed. Timings: merge 01:41:08Z. Verified: vitest charts+demo 126/126, check.mjs ok, biome clean, tsc clean, shots 1280/390 light+dark local and live. Slowed by: my chained merge+delete ran delete after failed merge (main moved, #79); restored branch, reopened PR, rebased (clean), force-with-lease, re-verified. WISH: merge step should not delete branch unless merge exit is 0.
