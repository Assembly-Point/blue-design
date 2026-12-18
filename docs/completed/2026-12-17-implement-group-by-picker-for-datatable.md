---
id: 2026-12-17-implement-group-by-picker-for-datatable
kind: implement
app: data
title: Group-by picker for DataTable
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-32
created: 2026-12-17T23:27:07.010Z
claimed: 2026-12-18T00:58:37.045Z
heartbeat: 2026-12-18T01:01:15.580Z
deadline: 2026-12-18T01:28:37.045Z
pr: https://github.com/Assembly-Point/apds/pull/78
completed: 2026-12-18T01:05:26.227Z
---

# Group-by picker for DataTable
Reference: storage `apps/web/src/features/inventory/boxFilters.ts` (GROUP_BY modes: category, checked, created, distance, place, none) and `boxGroups.ts` (orderGroupKeys).
Blue Design: `packages/data/src/table-model.ts` (groupBy fn, one key only), `packages/data/src/DataTable.tsx` (GroupToggle).
Change: add a `groupBy` option list to TableToolbar (picker with icon + label, FR/EN via i18n messages), and let the table state hold the choice.
Acceptance: unit test in packages/data/src/table-model.test.ts that the display list groups by each mode and orders keys newest first for dates; a test that "none" returns a flat list. Screenshot of the demo table at 1280 and 390 px in tmp/.
Do not change the sort or virtualisation code.

## Log

- 01:01 tsc ok, building
- 01:00 impl+tests done, checking
- 00:58 worktree created
## Retro

Unit and tsc proof only: no visual proof because LedgerDemo is not mounted on any route. Would first check route mounting. WISH: a route listing for @blue-design/data demos (demo-urls.mjs lists site pages only).
