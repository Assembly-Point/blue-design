# French roadmap titles and spec copy (fr4)

## Asked

Add an optional `fr` title to every roadmap item and sub-task, read it on French pages, translate spec states, a11y and variant notes, keep check-requirements passing.

## Plan

- [x] Translate the 374 unique roadmap titles into `fr` in site/roadmap.json (390 lines added, no other change)
- [x] Read `fr` in Roadmap.tsx and SystemsPage.tsx via roadmapTitle (data.ts); filter also matches French titles
- [x] Add typed French spec copy (builtin.fr.ts) for states, a11y and variant notes, rendered by SpecCatalog.tsx
- [x] Tests: builtin.fr.test.ts (shape and language selection)
- [x] Checks: vitest apps/site packages/specs packages/i18n, scripts/check.mjs, tsc, biome
- [ ] Visual check at phone and desktop widths (not done in this run)

## Decisions

- `fr` is the French title only; no note field added.
- RoadmapVotes.tsx renders vote titles from the Worker, not from roadmap.json, so it is not translated here.
- Spec copy lives in a typed side file keyed by spec id, because the spec model only had a French field for `wiki`.

## Files touched

- site/roadmap.json, apps/site/src/{data.ts,Roadmap.tsx,RoadmapFilter.tsx,SystemsPage.tsx,SpecCatalog.tsx}
- packages/specs/src/{builtin.fr.ts,builtin.fr.test.ts,index.ts}
- CHANGELOG.md, this handoff

## Changelog line

The roadmap, its progress tree and its filter show French titles on French pages, and the component catalogue reads its states, accessibility notes and variant notes in French.
fr: La feuille de route, son arbre d’avancement et son filtre affichent les titres en français sur les pages françaises, et le catalogue des composants lit ses états, ses notes d’accessibilité et ses notes de variantes en français.

## Retro

Duration: about 20 min; Verified how: vitest (178 pass), check.mjs, tsc, biome; Wasted time on: partial node_modules (npm ci needed); Faster next time: run npm ci first; Perfect? no; Follow-up: visual check at 375 and 1280 px in fr; Vote titles from the Worker still English.
