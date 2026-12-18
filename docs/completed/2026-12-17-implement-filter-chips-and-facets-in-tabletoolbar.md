---
id: 2026-12-17-implement-filter-chips-and-facets-in-tabletoolbar
kind: implement
app: data
title: Filter chips and facets in TableToolbar
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-74
created: 2026-12-17T23:24:33.147Z
claimed: 2026-12-18T04:06:59.290Z
heartbeat: 2026-12-18T04:10:20.419Z
deadline: 2026-12-18T04:36:59.290Z
pr: https://github.com/Assembly-Point/apds/pull/163
completed: 2026-12-18T04:14:28.231Z
---

# Filter chips and facets in TableToolbar (APDS)

Reference: vvd-photo-metadata `src/vvd_photo/web/static/app.js` (tree column menu lines 10046 to 10102, nav tab hide and reorder lines 7865 to 8061) for persisted view preferences.
Gap: APDS `TableToolbar` in `packages/data/src/DataTable.tsx` offers a search box only.

Do: add facet filters to `TableToolbar` (chip per active filter, clear-all, count of results, state kept in the URL query string and remembered per table id). Pure filter logic in `packages/data/src/table-filters.ts`, tests in `table-filters.test.ts`.

Acceptance:
- `table-filters.test.ts` asserts row results for given rows and filter sets, and that clear-all returns all rows.
- The URL restores the filters on reload (checked in a Playwright or screenshot run on the demo).
- Screenshot at 390 px shows chips wrap, not crop.

## Log

- 04:10 FacetBar+hook+i18n done; running tsc+vitest
- 04:09 table-model exact filter, table-filters.ts+test written; next hook+FacetBar
- 04:07 worktree made, npm ci started
## Retro

Would check the demo route for urlSync before promising URL restore; eval needs --wait-text. WISH: shot.mjs --select 'label text=value' to pick a facet without eval; WISH: a demo variant with urlSync on for reload checks.
