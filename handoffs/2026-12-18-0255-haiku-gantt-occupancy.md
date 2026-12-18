# Gantt live occupancy strip (haiku, impl-57)

Task: 2026-12-18-implement-gantt-live-occupancy-strip-above-rows (apds-parity queue).

## Asked
Occupancy strip above the Gantt rows: count of tasks running per day, aligned to the timeline columns, off by default, enabled in the demo.

## Plan
- [x] occupancy() pure function + ganttDayIso in gantt-model.ts, Vitest
- [x] showOccupancy prop, strip with role=img aria-label (peak), title per column (count and day)
- [x] fr/en keys in packages/data catalog; demo toggle key in demo catalog
- [x] biome, check.mjs, check-layers, tsc, build
- [x] screenshots (1280 light/dark, 390 light), looked at them

## Decisions
- occupancy(bars, bucketCount) takes ganttBars output (offset, span), so no rangeStart argument is needed.
- Buckets are day columns (the timeline's own unit), so the strip follows zoom for free.

## Files touched
packages/data/src/gantt-model.ts, gantt-model.test.ts, Gantt.tsx, Gantt.test.tsx, catalog.ts; apps/site/src/demo/DataDemo.tsx, catalog.demos.ts; CHANGELOG.md.

## Changelog line
Timeline charts can show an occupancy strip above the rows (see CHANGELOG.md).

## Retro
Duration: about 25 min. Verified: Vitest (38 tests in the two Gantt files), tsc, check scripts, screenshots light on/off, dark on, 390 on.
Not verified: keyboard focus on the strip (it is not focusable by design), zoom month at 390.
Wasted time on: tokenade hook noise on Read; the PS Get-Content encoding made the catalog look mojibake (the file is fine).
Faster next time: a single script for proof (build, serve, shots) with a fixed port list.
WISH: shot.mjs should accept a --click-text fallback list (fr or en label) so the locale does not need guessing.
