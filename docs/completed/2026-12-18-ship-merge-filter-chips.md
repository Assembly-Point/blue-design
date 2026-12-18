---
id: 2026-12-18-ship-merge-filter-chips
kind: ship
app: data
title: merge filter-chips
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-44
created: 2026-12-18T04:14:28.054Z
claimed: 2026-12-18T04:14:53.760Z
heartbeat: 2026-12-18T04:14:53.760Z
deadline: 2026-12-18T04:34:53.760Z
pr: 
completed: 2026-12-18T04:40:35.463Z
---

PR https://github.com/Assembly-Point/apds/pull/163, branch agent/filter-chips, worktree C:\Users\demersa\Documents\GitHub\apds-filter-chips

## Log

## Retro

PR 163 squash-merged (CI 2m; rebased onto main; added urlSync to bleuet-recipes in PieTables.tsx). Deploy 50223926665 cancelled by a newer main deploy; live from 50225681578 (success). Live kitchen 200, facet pickers render at 1280 dark. Verified locally: 1280 dark chip + Clear filters, 390 light chip, reload restores filter from URL (bleuet-recipes.f.name). 390 search not squeezed. Not done: live chip screenshot (needs interaction). Leftover dir C:/Users/demersa/Documents/GitHub/apds-filter-chips (node_modules only, worktree unregistered). WISH: taskq beat/done need full task id; remove-worktree leaves node_modules.
