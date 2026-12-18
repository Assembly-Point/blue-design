# French mode: Comparisons demos (PR 1 of several)

## Asked

French mode (?lang=fr) still shows English in the Comparisons demos and apps/site/src/demo/*. Move user-facing strings into typed catalogs, en and fr for every key, keep library and competitor widget names in English.

## Plan

- [x] worktree agent/fr6 from origin/main, npm ci
- [x] apps/site/src/demos/catalog.comparisons.ts (site.comparisonDemos, root Site), registered in packages/i18n/src/catalogs.test.ts
- [x] Antd, Chakra, LookParts, Mui, MoreComponents, OthersMore, ShadcnData, ShadcnData2, ShadcnOverlays, ShadcnOverlays2 use useComparisonT
- [x] biome, tsc, vitest apps/site + packages/i18n, scripts/check.mjs
- [ ] apps/site/src/demo/* (about 50 strings) in a follow-up PR
- [ ] native French review; visual check in browser not run (RAM)

## Decisions

- Kept English on purpose: Ant/Chakra/shadcn variant names (Primary, Default, Dashed, Text, Solid, Outline, Ghost, Secondary, Danger, Destructive), "OK" in the Ant modal, library names in headings, "Blue Design", "MUI (Material UI)".
- Sample data kept in code: customer names (Acme Inc...), plan names (Team, Enterprise, Starter), file names. Weekdays, months, traffic sources, roles are translated.
- Dynamic keys typed with ComparisonKey (catalog.comparisons.ts) so t() stays checked at compile time.
- Confirm sheet word is localized (supprimer / delete): typed confirmation matches the language.

## Files touched

- apps/site/src/demos/{Antd,Chakra,LookParts,Mui,MoreComponents,OthersMore,ShadcnData,ShadcnData2,ShadcnOverlays,ShadcnOverlays2,catalog.comparisons}.ts(x)
- packages/i18n/src/catalogs.test.ts, CHANGELOG.md

## Changelog line

The Comparisons page demos (Ant Design, Chakra UI, MUI and shadcn/ui lookalikes) read fully in French; library names and competitors' own variant labels stay in English.
fr: Les démonstrations de la page Comparaisons (imitations d’Ant Design, Chakra UI, MUI et shadcn/ui) se lisent entièrement en français ; les noms des bibliothèques et les libellés de variantes des concurrents restent en anglais.

## Retro

Duration: about 40 min; Verified how: vitest apps/site + packages/i18n (170 + 104 pass), tsc clean, biome, scripts/check.mjs; Wasted time on: the file viewer dropped some JSX lines, so files were re-read with Read before rewriting; Faster next time: Read before Write; Perfect? no (not visually checked, fr needs native review); Follow-up: apps/site/src/demo/* strings.
