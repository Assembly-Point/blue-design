---
id: 2026-12-18-ship-merge-fr-rows
kind: ship
app: data
title: merge fr-rows
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-53
created: 2026-12-18T05:15:14.945Z
claimed: 2026-12-18T05:15:52.125Z
heartbeat: 2026-12-18T05:15:52.125Z
deadline: 2026-12-18T05:35:52.125Z
pr: 
completed: 2026-12-18T05:29:57.275Z
---

PR https://github.com/Assembly-Point/apds/pull/177, branch agent/fr-rows, worktree C:\Users\demersa\Documents\GitHub\apds-fr-rows

## Log

## Retro

Merged PR 177 (squash, 050256c3 rebased on a1ff8b2a). Verified: check, check-layers, check-i18n, vitest packages/data 238/238, tsc clean, biome clean, build ok, CI 2m31s pass. Looked at kitchen fr dark 1280: '6 lignes' shown. Mobile 390 hides row count (sm:inline, existing). 1-ligne filter not visually proven (search input filter did not apply via eval; unit test covers 1 ligne). Deploy green, /design/app/kitchen/ 200. Wish: shot.mjs --eval runs before filter input events, no way to drive React filters; add --type option.
