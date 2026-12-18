# Licenses table: descriptions and sorting

## Asked

Alex (Blue List thread): "add description to each, make table sortable" for https://alderoberge.com/design/about/licenses. Source repo confirmed by Alex: blue-design (found in Assembly-Point/apds, apps/site/src).

## Plan

- [x] scripts/licenses.mjs: keep each package's `description` (test in scripts/licenses.test.mjs)
- [x] LicensesList.tsx: Description column, click-to-sort headers, sort kept in the URL
- [x] i18n: Description column label in fr and en
- [x] CHANGELOG.md line (en and fr)
- [x] Browser check at desktop and phone widths
- [ ] Commit on agent/licenses-sort, PR, merge, watch Deploy

## Decisions

- Plain table, not the shared DataTable: its rows are a fixed 36 px, which would crop the long descriptions. Sorting reuses `sortRows` from @blue-design/data.
- Description comes from each package.json at build time, the same source as name, version and license.
- Packages without a description show an empty cell (about 17 of 326 packages).
- Sort is in the URL (`?sort=<col>&dir=<asc|desc>`), so a shared link opens the same order.

## Files touched

- scripts/licenses.mjs
- scripts/licenses.test.mjs (new)
- apps/site/src/LicensesList.tsx
- apps/site/src/i18n.ts
- CHANGELOG.md
- handoffs/2026-12-18-0219-claude-licenses-sort.md

## Changelog line

The licences table shows what each package does, and each column can be sorted (the sort stays in the link).
  fr: Le tableau des licences présente ce que fait chaque paquet, et chaque colonne se trie (le tri reste dans le lien).

## Retro

Duration: about 30 min; Verified how: vitest on scripts/licenses.test.mjs, typecheck, biome, check-i18n, full build (licenses.json has 309 of 326 descriptions), headless Chromium at 1280 and 390 px (sort by Description and Version, URL updated); Wasted time on: finding the source repo; Faster next time: ask for the repo at the start; Perfect? no; Follow-up: phone view scrolls sideways inside the table to reach Description.
