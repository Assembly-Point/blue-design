---
id: 2026-12-18-implement-grouped-table-group-header-label-stays-visible-w
kind: implement
app: data
title: Grouped table: group header label stays visible when the table scrolls sideways at 390
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-81
created: 2026-12-18T04:33:54.850Z
claimed: 2026-12-18T04:48:54.126Z
heartbeat: 2026-12-18T04:56:30.891Z
deadline: 2026-12-18T05:18:54.126Z
pr: https://github.com/Assembly-Point/apds/pull/174
completed: 2026-12-18T04:57:07.426Z
---

Follow-up from PR #161 (phone polish, merged 37c2635f): in the grouped DataTable at 390 px the group header row label ('To do 12') scrolls out of view sideways with the columns. Make the group label sticky left (position sticky, left 0, opaque token background like the pinned Task column, same z-order below the sticky header), keep the count visible. Route: /design/demo/data/ (use shot.mjs --scroll-to / --el, horizontal scroll with --eval on the scroll container). Vitest outcome test for the class/structure, shots at 390 light+dark before/after, LOOK at them.

## Log

- 04:56 proof done; committing
- 04:56 proof shots retaken; investigating blank label in shot.mjs output
- 04:54 sticky moved to inner div (td cannot stick at full row width); rebuilt
- 04:51 checks ran
- 04:50 test added
- 04:49 worktree ready, sticky td in DataTable group row, writing test
## Retro

Would have checked the scroll container and sticky rules with a DOM probe before the first shot: a td as wide as the row cannot stick, so the sticky wrapper had to be an inner div. shot.mjs --eval runs before --wait, so scroll only after --wait-text Task. WISH: shot.mjs flag to scroll a named container (--scroll-x css N) and a route list for variant ids in the task body.
