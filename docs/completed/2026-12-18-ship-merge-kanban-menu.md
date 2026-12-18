---
id: 2026-12-18-ship-merge-kanban-menu
kind: ship
app: kanban
title: merge kanban-menu
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-69
created: 2026-12-18T06:33:01.585Z
claimed: 2026-12-18T06:33:39.253Z
heartbeat: 2026-12-18T06:33:39.253Z
deadline: 2026-12-18T06:53:39.253Z
pr: 
completed: 2026-12-18T06:43:11.907Z
---

PR https://github.com/Assembly-Point/apds/pull/200, branch agent/kanban-menu, worktree C:\Users\demersa\Documents\GitHub\apds-kanban-menu

## Log

## Retro

PR 200 merged as 4e6a6c87 (squash), CI 3m12s green, Deploy success. Rebased on origin/main, added Shift+ArrowRight test (already worked via e.key), fixed duplicated fr changelog line and added the en line. Shift+arrow existed; M picker and move-undo not built: filed implement task kanban M picker and move undo. Visual proof 1280/390 light+dark for focus, menu, Delete+Undo, looked OK. Farm demo has no onOpen so no Ouvrir item there (component demo has it). Remote branch deleted after MERGED. INCIDENT: 'git worktree remove' (no --force) deleted ignored tmp/ of apds-kanban-menu including another session's tmp/parity PNGs (kanban-menu-*.png, 01:31); not recoverable. WISH: shipper must check tmp/ before worktree remove; WISH: demo farm pages need onOpen for Ouvrir.
