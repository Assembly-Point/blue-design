---
id: 2026-12-18-ship-merge-fr-leftovers
kind: ship
app: tokens
title: merge fr-leftovers
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-54
created: 2026-12-18T05:21:21.708Z
claimed: 2026-12-18T05:21:49.209Z
heartbeat: 2026-12-18T05:31:31.818Z
deadline: 2026-12-18T05:41:49.209Z
pr: 
completed: 2026-12-18T05:41:04.322Z
---

PR https://github.com/Assembly-Point/apds/pull/179, branch agent/fr-leftovers, worktree C:\Users\demersa\Documents\GitHub\apds-fr-leftovers. Proof routes: /design/app/picking, /design/app/devices/mouse (fr).

## Log

## Retro

PR 179 rebased, biome fixed CHANGELOG.md (CI lint red), checks green, merged squash d6711ade. FR rescan of 10 routes: no English leftovers (no implement task filed). Deploy 50232259649 cancelled by newer main pushes; #180 deploy queued behind others, not yet confirmed live. WISH: Deploy concurrency cancels superseded runs, so the merge run never reports; watch the newest run covering the merge sha. --help: shot.mjs args must follow url and out path; --eval output only shows via document.title.
