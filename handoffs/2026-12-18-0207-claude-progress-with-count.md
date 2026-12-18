# Progress with count and ETA (impl-49)

## Asked
Progress: count (value/total, percent), time left (fr/en), determinate and indeterminate, done and error, role=progressbar with aria-valuenow/valuetext, pure ETA maths with smoothing and tests, reduced-motion safe, demo that advances. Task `2026-12-17-implement-progress-with-count-and-eta`.

## Plan
- [x] progress-eta.ts (nextRate EMA, remainingMs, formatDuration, percentOf) + tests
- [x] Progress.tsx props count, remainingMs, status; catalog fr/en keys
- [x] ProgressDemo at /design/demo/progress (routes.tsx, scripts/routes.mjs, i18n)
- [x] vitest, tsc, check-layers, build, PNGs 1280/390 light/dark
- [ ] check.mjs, biome, commit, PR, ship task

## Decisions
- Rate is an exponential moving average of items per ms (ETA_SMOOTHING 0.25). Stalls lower the rate, so the ETA grows.
- Units are the same in fr and en (s, min, h), so formatDuration is shared.

## Files touched
- packages/ui/src/progress-eta.ts, progress-eta.test.ts, Progress.tsx, Progress.test.tsx, catalog.ts, index.ts
- apps/site/src/demo/ProgressDemo.tsx, routes.tsx, apps/site/src/i18n.ts, scripts/routes.mjs
- CHANGELOG.md

## Changelog line
Long jobs show count and time left (fr/en).

## Retro
- Verified: vitest (17 tests), tsc, check-layers, build, PNGs at 1280 and 390, light and dark.
- Open: the Pause button label truncates to "Pau..." (Button fit logic measured for "Start"). Not fixed here.
- WISH: a shot.mjs flag to wait for a named element, and a one-line local static server with clean URLs (npx serve returned 404 on /design/... routes).
