---
id: 2026-12-18-ship-merge-graph-dock-fix
kind: ship
app: node-editor
title: merge graph-dock-fix
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-66
created: 2026-12-18T06:20:43.322Z
claimed: 2026-12-18T06:21:33.690Z
heartbeat: 2026-12-18T06:33:31.062Z
deadline: 2026-12-18T06:41:33.690Z
pr: 
completed: 2026-12-18T06:43:15.090Z
---

PR https://github.com/Assembly-Point/apds/pull/196, branch agent/graph-dock-fix, worktree C:\Users\demersa\Documents\GitHub\apds-graph-dock-fix

## Log

## Retro

PR 196 merged at 22d411d3 before the two proof fixes (dock body 44 px not 160; phone sheet clipped by frame). Fixes on follow-up PR 201 (squash-merged, Deploy green). CI on 196 push did not start: used workflow_dispatch. Wasted: shot.mjs --eval runs before --wait, so use --wait-text. WISH: ship should refuse merge if PR head moved after CI.
