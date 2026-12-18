# Licences table: descriptions and sorting

## Asked

Alex: "add description to each, make table sorteable" on https://alderoberge.com/design/about/licenses.

## Plan

- [x] Read licenses generator, table component, i18n keys
- [x] Generator keeps each package's description (scripts/licenses.mjs)
- [x] Table shows a Description column and sorts on each column title (URL ?sort=&dir=)
- [x] Tests for the generator and the sort order
- [x] Changelog line (EN + FR)
- [ ] Typecheck, unit tests, biome, build, screenshot at phone and desktop widths
- [ ] PR to main, merge when green

## Decisions

- Description comes from each installed package.json, so it is filled at build time like the licence.
- Sort state is in the URL, as AGENTS.md section 11 asks.
- Packages with no description keep an empty cell so columns stay aligned.

## Files touched

- scripts/licenses.mjs, scripts/licenses.test.ts
- apps/site/src/LicensesList.tsx, apps/site/src/LicensesList.test.ts
- apps/site/src/i18n.ts
- CHANGELOG.md

## Changelog line

The licences table lists a description for each package, and every column can be sorted by clicking its title (the choice stays in the link).
  fr: Le tableau des licences affiche une description pour chaque paquet, et chaque colonne se trie en cliquant sur son titre (le choix reste dans le lien).

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? ; Follow-up:
