# Scatter chart (swarm C5)

## Asked

Swarm backlog C5: the analytics dashboard draws posts by reach and engagement on log axes and pages by date on a time axis (`drawReelScatter` in vvd-website-analytics interactive/app.js). APDS had no scatter.

## Plan

- [x] `packages/charts/src/scatterModel.ts`: axisDomain, project, axisTicks, placeLabels, readingOrder (pure, tested)
- [x] `packages/charts/src/Scatter.tsx`: ChartShell + table twin, size by area, heat colour, split lines, trend, non-overlapping labels, tooltip, roving tab stop with arrows, Home, End, Esc
- [x] Catalog keys fr + en, exports, gallery doc and demo (yield by soil pH)
- [x] Changelog, swarm state

## Decisions

- Linear axes start at 0 only when 0 is near the data (pH 4.5 to 5 is not squashed against 0).
- The data area is inset by half the largest mark so edge points stay whole.
- Labels that find no free slot are dropped, never drawn over another; tooltip and table still name every point.
- One point in the tab order, like Heatmap: hundreds of points must not cost hundreds of Tab presses.

## Files touched

packages/charts/src/{Scatter.tsx, Scatter.test.tsx, scatterModel.ts, scatterModel.test.ts, catalog.ts, index.ts}, apps/site/src/gallery/docs.charts.tsx, CHANGELOG.md, docs/swarm/APDS_SWARM_STATE.md

## Changelog line

New Scatter chart: compare items on two measures (linear, log or time axes), with point size and colour, labels that never overlap, a tooltip and arrow-key travel between points.

## Retro

- Duration: 30 min.
- Verified how: 19 new tests pass, tsc, biome. Screenshots of /design/components at 1280 and 390 px, light and dark, with keyboard focus and tooltip.
- Wasted time on: the components page scrolls lazily; scroll the section's last element into view before looking for the chart.
- Perfect? no: the French labels are mine; a native speaker may want to check « nuage de points ».
- Follow-up: none.
