# ForceGraph blank, Perf panel table

## Asked

Fix ForceGraph is blank. Make Perf panel be a table, single column, hover the bar to see the value.

## Plan

- [x] ForceGraph: node positions were memoised once, before they existed
- [x] PerfTable for compact and full variants

## Decisions

- One metric per row; the full variant tiles are replaced by the same table.

## Files touched

- packages/charts/src

## Retro

Duration: 10 min; Verified how: vitest, check, browser; Perfect? yes
