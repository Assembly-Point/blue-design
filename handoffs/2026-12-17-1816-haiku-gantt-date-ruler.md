# Gantt: date ruler and today line

## Asked

Task gantt-date-ruler (from apds-parity queue): add a date ruler above Gantt bars and a today line, per the reference in vvd-photo-metadata.

## Plan

- [x] ganttTicks and ganttTodayOffset in gantt-model.ts, tests first
- [x] Gantt.tsx ruler row and today line, labels from catalog (fr and en)
- [x] vitest packages/data, tsc
- [ ] visual check at 1280 and 390 (not done: demo route showed onboarding overlay in headless shot)

## Decisions

- Ticks every 7 days, ISO YYYY-MM-DD labels built from local date parts (no UTC shift).
- Today line only when today is inside the range.

## Files touched

- packages/data/src/gantt-model.ts, gantt-model.test.ts
- packages/data/src/Gantt.tsx
- packages/data/src/catalog.ts
- CHANGELOG.md

## Changelog line

The Gantt chart shows a date ruler above the bars (a date every 7 days) and a red line for today when today is in the range.
fr: Le diagramme de Gantt affiche une règle de dates au-dessus des barres (une date toutes les 7 jours) et une ligne rouge pour aujourd’hui lorsque la date est dans la plage.

## Retro

Duration: about 35 min; Verified how: vitest packages/data (65 pass), tsc, biome; Wasted time on: npm ci and build (~5 min each), screenshot stuck on onboarding; Faster next time: shot.mjs should set apds.onboarding.v1 in localStorage; Perfect? no; Follow-up: visual check at 1280 and 390.
