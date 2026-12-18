---
id: 2026-12-18-ship-merge-gantt-dates
kind: ship
app: gantt
title: merge gantt-dates
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-68
created: 2026-12-18T06:26:48.058Z
claimed: 2026-12-18T06:27:26.412Z
heartbeat: 2026-12-18T06:27:26.412Z
deadline: 2026-12-18T06:47:26.412Z
pr: 
completed: 2026-12-18T06:45:08.546Z
---

PR https://github.com/Assembly-Point/apds/pull/199, branch agent/gantt-dates, worktree C:\Users\demersa\Documents\GitHub\apds-gantt-dates

## Log

## Retro

Merged #199 squash after rebase onto origin/main (#197 landed, 1 clean rebase). Fix: kitchen Gantt opens with today a third from left (thirdScrollLeft, tested), until pan/wheel/keydown. CI 3m17s on rebased head. Deploy success (run 50242034169). Live 390 check: today 142-144 inside scroller 36-354. Gap: shot.mjs ran blank once (root empty, 404s); a scratch playwright script was reliable. WISH: shot.mjs --eval should wait for [aria-current] or a root child before evaluating. Leftover ignored node_modules in removed worktree apds-gantt-dates not deleted.
