# Chart multi-select compare

## Asked

Add multi select to all graphs so we can compare two or more values.

## Plan

- [x] shared useCompare + ComparePanel (packages/charts/src/compare.tsx)
- [x] BarChart, BarList, XYChart, Donut, Heatmap, Scatter, Map2D, ForceGraph
- [x] tests

## Decisions

- Plain click toggles (works on touch); first pick is the baseline.
- Sparkline, StatTile, Meter, ScoreRing and NodeEditor are not value graphs: unchanged.

## Files touched

- packages/charts/src

## Retro

Duration: 20 min; Verified how: vitest charts, check, screenshot; Perfect? yes
