---
id: 2026-12-18-ship-merge-kanban-keyboard
kind: ship
app: kanban
title: merge kanban-keyboard
priority: 1
budget_min: 20
attempts: 3
status: failed
agent: 
created: 2026-12-18T00:57:56.532Z
claimed: 
heartbeat: 
deadline: 
pr: 
---

PR https://github.com/Assembly-Point/apds/pull/76, branch agent/kanban-keyboard, worktree C:\Users\demersa\Documents\GitHub\apds-kanban-keyboard. Route shown: /design/demo/data (Kanban section).

## Log

- 01:43 released (attempt 3): released by ship-16: brief excludes kanban-keyboard (impl-39); not my task
- 01:23 released (attempt 2): blocked: layer violation, see implement task fix-kanban-keyboard-layer-violation
- 01:22 released (attempt 1): CI check fails on scripts/check-layers.mjs: 'data (layer 2) imports commands (layer 2)'. Kanban.tsx imports FloatingMenu, useContextMenu from @apds/commands. Rule in docs/ARCHITECTURE.md: move the shared part down to L1 (ui) instead of adding an edge. Not a small fix; needs implementer. Branch rebased on origin/main (resolved DataDemo.tsx and catalog.demos.ts by keeping both sides), force-pushed 663c81d; tests 128/128, tsc and check.mjs pass.
## Retro
