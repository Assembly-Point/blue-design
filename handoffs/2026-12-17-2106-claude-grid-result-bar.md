# Grid result bar and group-similar toggle in CardGrid
## Asked
Parity task grid-result-bar (impl-45): add to CardGrid a result bar (count, toolbar slot, density toggle) and a "group similar" toggle that groups similar cards under a collapsible header with count. Proof on /design/demo/data, section Gallery (Galerie in fr).

## Plan
- [x] Claim task, worktree agent/grid-result-bar, npm ci
- [x] CardGrid: resultLabel, toolbar, groupSimilar, similarKey, density state
- [x] Demo: photos one and two share similar key; toggle wired in Gallery
- [x] Vitest CardGrid.test.tsx (count, toggle call, group collapse)
- [x] biome, check.mjs, check-layers, tsc, build, PNG proof
- [ ] PR, ship task, taskq done

## Decisions
- Density is local state (not in URL); group-collapse state is local too. Follow-up if the view must survive a reload.
- Ungrouped cards render after the groups with no header.
- Keyboard nav across collapsed groups does nothing for hidden cards (known gap).

## Files touched
- packages/data/src/CardGrid.tsx, CardGrid.test.tsx (new), catalog.ts
- apps/site/src/demo/DataDemo.tsx
- CHANGELOG.md

## Changelog line
Photo and card grids show a result count, a compact or comfortable density toggle, and a "Group similar" toggle that puts similar cards under one collapsible header with their count.
  fr: Les grilles de cartes affichent maintenant le nombre de résultats, un bouton de densité compact ou confortable, et « Grouper les similaires » qui regroupe les cartes semblables sous un en-tête repliable avec leur nombre.

## Retro
Duration: ~20 min; Verified how: vitest (8 in data pkg, 145 total), tsc, biome, check.mjs, check-layers, build, PNGs 1280/390 light/dark; Wasted time on: shot.mjs eval could not scroll the inner container, used a Playwright probe; Faster next time: shot.mjs needs an inner-scroll option; Perfect? no; Follow-up: sort/group-by select in toolbar not wired in demo.
