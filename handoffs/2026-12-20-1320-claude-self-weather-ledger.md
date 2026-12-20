# Record the Self and weather moves, keep regional page languages

## Asked

Move Self and weather to Blue Design.

## Decisions

- `I18nProvider` and `persistLocale` no longer turn `<html lang="fr-CA">` into `fr`: weather's browser tests caught it.
- The ledger and the lessons are in docs/swarm/ECOSYSTEM.md.

## Files touched

- packages/i18n/src/locale.ts, context.tsx, pageLanguage.test.ts, docs/swarm/ECOSYSTEM.md, CHANGELOG.md

## Retro

Verified how: `npm run check`. Follow-up: the CI run for `a7fc7dc4` hit its 15 minute limit in the build step while the runner was busy with other jobs; nothing in it failed.
