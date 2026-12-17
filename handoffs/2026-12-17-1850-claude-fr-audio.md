# French pass: Audio page (part 1 of the wiki and demo French pass)

## Asked

Translate the English still shown in French mode on Audio, Comparisons, the Magic page and the /design/demo pages, through the typed catalog. Fix the hard-coded-text check. Several small PRs allowed.

## Plan

- [x] Audio.tsx: bus names and event descriptions move to the pages catalog (fr and en keys)
- [x] tsc, i18n tests, check-i18n, biome
- [ ] PR merged
- [ ] Comparisons demos (demos/Mui, Antd, Chakra, MoreComponents, LookParts)
- [ ] apps/site/src/demo and demos/* (about 250 hits from find-hardcoded)

## Decisions

- No Magic page exists in apps/site/src any more (only a comment in Particles.tsx). Nothing to translate there.
- `node scripts/check-i18n.mjs` already passes on main (1 baseline literal, a false positive on an import in LibraryPicker.tsx). No change.
- Event names (ui:click, beat...) and bus identifiers stay English; only the descriptions are French.

## Files touched

- apps/site/src/Audio.tsx
- apps/site/src/catalog.pages.ts
- CHANGELOG.md
- handoffs/2026-12-17-1850-claude-fr-audio.md

## Changelog line

French: the Audio page describes the sound buses and events in French (names of code events stay as they are).
  fr: La page Audio décrit maintenant en français les bus et les événements sonores (les noms d’événements du code restent tels quels).

## Retro

Duration: about 25 min; Verified how: vitest packages/i18n and navI18n test (88 passed), tsc --noEmit exit 0, check-i18n ok, biome --write; Wasted time on: npm ci needed (vitest missing from partial node_modules); Faster next time: run find-hardcoded per folder first; Perfect? no; Follow-up: demo folder and Comparisons demos remain (see Plan).
