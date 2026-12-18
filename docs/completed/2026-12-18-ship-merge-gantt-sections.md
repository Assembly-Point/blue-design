---
id: 2026-12-18-ship-merge-gantt-sections
kind: ship
app: gantt
title: merge gantt-sections
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-33
created: 2026-12-18T03:09:16.769Z
claimed: 2026-12-18T03:16:56.900Z
heartbeat: 2026-12-18T03:20:20.063Z
deadline: 2026-12-18T03:36:56.900Z
pr: https://github.com/Assembly-Point/apds/pull/126
completed: 2026-12-18T03:28:07.778Z
---

PR https://github.com/Assembly-Point/apds/pull/126, branch agent/gantt-sections, worktree C:\Users\demersa\Documents\GitHub\apds-gantt-sections. Route /design/demo/data/ (Timeline), section Planning and Release, sort/filter row and occupancy toggle. Proof PNGs in apds-gantt-sections tmp/ (1280 light, 390 dark and light collapsed). Vitest data suite 180 pass, tsc ok, check and check-layers ok. Rebased on origin/main (occupancy strip kept).

## Log

- 03:20 screens ok, lint fix pushed, CI running
## Retro

Merged PR 126 squash 3e3e509. Rebase clean. Screens 1280/390 light+dark looked fine, no hard-coded colour, no phone overflow beyond scrollable timeline. Biome warning (non-null assertion) and format fixed on branch. CI ~2m24s, Deploy ~3m15s (merge 03:23:07 to live 03:26:42). Wasted: gh 403 rate limits, local gh branch delete failed because main is a worktree (deleted remote branch by hand). Wish: shot.mjs should serve /design/assets from dist so the demo renders without 404s in a local dist. WISH: a ship script that merges via API and deletes the remote branch without touching local main.
