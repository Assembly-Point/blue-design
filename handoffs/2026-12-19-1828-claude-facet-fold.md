# Fold data table filters on phones

## Asked

Blue Design improvement swarm (Alex, 2026-12-19). First concrete item from handoffs/OPEN.md: on a 390 px phone, a DataTable with many facet filters pushes its rows far down.

## Plan

- [x] Read FacetBar.tsx, its DataTable and CardGrid usages, and the facet rule (table-filters.ts)
- [x] Fold facet pickers behind one Filters button under 640 px; chips and Clear stay visible
- [x] Tests: toggle state (aria-expanded), chips outside the folded panel
- [x] Fix CardGrid group-header test selector, which matched the new toggle
- [x] npm run check baseline green before the change; data package tests 338 pass after
- [x] Phone screenshots at 390 px, closed and open (kitchen page, English locale)

## Decisions

- Chips and Clear are outside the fold so active filters are never hidden.
- The toggle is hidden at 640 px and up (sm:hidden); the pickers are always shown on desktop.

## Files touched

- packages/data/src/FacetBar.tsx
- packages/data/src/FacetBar.test.tsx (new)
- packages/data/src/CardGrid.test.tsx
- packages/data/src/catalog.ts (Data.Table.Filter.Open, fr and en)
- CHANGELOG.md

## Changelog line

Phone: a data table with many filters folds them behind one Filters button.

## Retro

- Duration: one session.
- Verified how: npm run check before and after the unit test run; 43 data test files pass; phone screenshots of /design/app/kitchen at 390 px.
- Wasted time on: serve (the npm one) returned 500 on directory listings; python3 http.server worked.
- Faster next time: run the Chromium with executablePath /opt/pw-browsers/chromium, not the default Playwright download.
- Perfect? no
- Follow-up: the French label "Filtres" and the wording were not reviewed by a native speaker. The desktop layout was not checked at 1280 px in this pass.
