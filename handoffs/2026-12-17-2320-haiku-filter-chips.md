# Filter chips and facets in TableToolbar
## Asked
Parity task filter-chips-and-facets: APDS TableToolbar offers only search; add facet filters, chips, clear-all, row count, state in URL and remembered per table id.

## Plan
- [x] pure facet rules in table-filters.ts + tests
- [x] exact-value filter in table-model applyFilters
- [x] hook: filters remembered per table id, clearFilters, allRows
- [x] FacetBar (pickers, chips, clear) wired into TableToolbar
- [x] i18n fr and en
- [x] tsc, vitest, biome
- [x] proof PNGs 1280 and 390, light and dark (Owner facet and chip)
- [ ] URL reload restore checked in a browser (not run: the ledger demo has urlSync off)

## Decisions
- Facet filter means exact value (case-insensitive). Substring matching stays for the search box.
- A column gets a facet with 2 to 15 distinct values (FACET_MAX).
- Filters restore from the URL first, else from localStorage `apds.tablefilters.<id>`.

## Files touched
- packages/data/src/table-filters.ts, table-filters.test.ts (new)
- packages/data/src/FacetBar.tsx (new)
- packages/data/src/DataTable.tsx, use-data-table.ts, table-model.ts, catalog.ts
- CHANGELOG.md

## Changelog line
Data tables show a facet picker for each column with a few values and a chip per active filter, with Clear filters.
  fr: Les tableaux de données affichent un sélecteur de facette pour chaque colonne à quelques valeurs et une puce par filtre actif, avec Effacer les filtres.

## Retro
Duration: about 25 min; Verified how: vitest data suite (197 pass), tsc, build, shot.mjs 1280 and 390 light and dark with Owner facet set via --eval; Wasted time on: eval ran before hydration (needed --wait-text); Faster next time: give shot.mjs a --select flag; Perfect? no; Follow-up: browser check of URL reload on a urlSync demo, and the 390 px toolbar squeezes the search box to "Searc" (pre-existing row, not touched).
