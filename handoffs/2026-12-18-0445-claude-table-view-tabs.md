# Table view tabs with URL state

## Asked

Parity task table-view-tabs (impl-78): add view tabs above a table, active view in `?view=`, arrow keys, reload restores. Build on PR #163 (facet chips), do not duplicate.

## Plan

- [x] Pure view rules (`packages/data/src/view-tabs.ts`) + tests
- [x] `ViewTabs` on `LineTabs` from `@blue-design/ui`, URL sync, tabpanel (`ViewTabs.tsx`) + tests
- [x] Demo: recipe table in `apps/site/src/demo/PieTables.tsx` (All / Margin under 70 %), fr + en keys
- [x] Checks: vitest, biome, check-layers, check.mjs, tsc, build
- [x] Proof PNGs at 1280 and 390, light and dark, tab 2 and URL restore
- [ ] PR, ship task, taskq done

## Decisions

- Views live in `packages/data` (next to the table they filter), not `packages/ui`: they need rows.
- The first view is never written to the URL.
- Threshold 70 % (the first draft at 60 % matched no row in the sample data).

## Files touched

- packages/data/src/view-tabs.ts, view-tabs.test.ts, ViewTabs.tsx, ViewTabs.test.tsx, index.ts
- apps/site/src/demo/PieTables.tsx, catalog.demos.ts
- CHANGELOG.md, this handoff

## Changelog line

Data tables can show saved views as tabs (All, Margin under 70 %).

## Retro

- Duration: about 30 min (claim budget).
- Verified how: vitest (6 tests), tsc, biome, check.mjs, check-layers, build, shot.mjs at 1280 and 390, light and dark.
- Wasted time on: guessing the demo route (`/design/app/kitchen`, not `/design/demo`) and the locale (English by default).
- Faster next time: a route list in the role doc; a shot.mjs wait on a real DOM label.
- Perfect? no. Follow-up: popstate (back/forward) does not re-read the view; the view changes only on tab click.
