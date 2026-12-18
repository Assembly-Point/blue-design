# Comparison page: show more libraries

## Asked

Alex (voice): the comparison page only compares Blue Design with shadcn, with MUI at the bottom. Show all the libraries, in scrollable panes, or let him turn each one on or off so he can see all the components.

## Plan

- [x] Library list and URL parsing in apps/site/src/comparisonLibraries.ts (+ tests)
- [x] Provider, picker and gates in LibraryPicker.tsx; Pair hides rows of switched-off libraries
- [x] Picker placed above the demos on Comparisons.tsx; sections gated by library
- [x] Build, typecheck of changed files, unit tests, screenshot of picker (light, 1280)
- [ ] PR, CI, merge

## Decisions

- Chose on/off toggles over horizontal panes: all libraries are on by default, so the page shows everything, and a toggle hides what Alex does not need. Horizontal scroll panes not built.
- The choice lives in `?libs=` (absent = all on), so a link restores it.
- Only the comparison page changed; the separate audit thread is not touched.

## Files touched

- apps/site/src/Comparisons.tsx, demos/Pair.tsx
- apps/site/src/LibraryPicker.tsx, comparisonLibraries.ts, comparisonLibraries.test.ts (new)
- CHANGELOG.md

## Changelog line

The Comparisons page now lets you turn each design system on or off (shadcn/ui, MUI, Chakra UI, Ant Design), so you can see all of them at once or only the ones you pick.
fr: La page Comparaisons permet maintenant d’activer ou de désactiver chaque système de design (shadcn/ui, MUI, Chakra UI, Ant Design), pour tous les voir ou seulement ceux que vous choisissez.

## Retro

Duration: about 15 min; Verified how: vitest (5 tests), build, biome, screenshot of picker light 1280, row count 60 all on vs 10 with ?libs=mui; Wasted time on: nothing; Perfect? no; Follow-up: dark mode and phone width of the picker not looked at; horizontal scroll panes not built.
