---
id: 2026-12-18-ship-merge-graph-layout
kind: ship
app: node-editor
title: merge graph-layout
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-45
created: 2026-12-18T04:24:57.377Z
claimed: 2026-12-18T04:25:25.704Z
heartbeat: 2026-12-18T04:26:03.318Z
deadline: 2026-12-18T04:45:25.704Z
pr: 
completed: 2026-12-18T04:41:27.139Z
---

PR https://github.com/Assembly-Point/apds/pull/164, branch agent/graph-layout (b1e8382d, rebased on origin/main), worktree C:\Users\demersa\Documents\GitHub\apds-graph-layout. Verify: CI green, squash merge, Deploy run, Live: tidy graph button. Proof PNGs in apds-graph-layout\tmp\s100-*.png (100-node before/after, 1280 and 390, light and dark, undo). Local: biome, vitest graphLayout, tsc, check.mjs, check-layers all pass.

## Log

## Retro

Timings: CI 2m18s then 3m0s after rebase; Deploy ~4 min, success. Slowed by: main moved twice (rebase + force-lease each time, PR went CONFLICTING once), route in brief was /design/demo/graph (404) but real route is /design/app/irrigation; eval results are invisible in shot.mjs (use console.error + grep). Merge: squash went through despite the 'auto' hint text. WISH: shot.mjs print --eval return value; brief should list the real route. Verified: fresh build, 100-node before/after at 1280 dark, 390 light and FR (Ranger le graphe), tidy button 44x44 at 390, tsc, check, check-layers, biome, CI green. Not run: undo PNG (author's proof).
