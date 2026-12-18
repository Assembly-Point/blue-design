---
id: 2026-12-18-implement-kanban-m-opens-a-column-picker-and-card-moves-ar
kind: implement
app: kanban
title: kanban: M opens a column picker and card moves are undoable
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-106
created: 2026-12-18T06:34:26.219Z
claimed: 2026-12-18T06:44:15.935Z
heartbeat: 2026-12-18T06:44:15.935Z
deadline: 2026-12-18T07:14:15.935Z
pr: https://github.com/Assembly-Point/apds/pull/205
completed: 2026-12-18T06:53:47.487Z
---

Follow-up from PR 200. Shift+Arrow already moves (e.key is unchanged). Missing: M key opens a column picker for the focused card; moves (keyboard and drag) should offer Undo like Delete does (undoStrip in packages/data/src/Kanban.tsx). Add vitest outcome tests.

## Log

## Retro

Would check the variant route first (kanban-lanes in packages/data/src/variants.ts) instead of probing demo pages. WISH: a taskq or shot helper that prints a variant id from the component name. Shared MenuList row is 36 px, below the 44 px target: a follow-up for the commands package.
