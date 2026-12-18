# Gantt: segmented bars with legend
## Asked
Parity task gantt-segmented-bars (impl-80): tasks carry optional stages drawn inside their bar, with a legend.
## Plan
- [x] model: GanttTask.segments, clipping, segmentLegend (tests)
- [x] Gantt.tsx: segments overlay, legend under chart, i18n fr/en
- [x] demo: bake stages on the farm schedule (FarmBoards via seasonModel)
- [x] checks: vitest data, biome, tsc
- [ ] PR, ship task, taskq done
## Decisions
- Stage offsets are relative to the bar's first day; out-of-range days clipped.
- Stage labels are written inside the segment (text, not colour alone); legend lists stage titles.
## Files touched
- packages/data/src/gantt-model.ts, gantt-model.test.ts, Gantt.tsx, Gantt.test.tsx, catalog.ts, index.ts
- apps/site/src/demo/seasonModel.ts
- CHANGELOG.md
## Changelog line
Gantt bars can hold stages...
## Retro
Duration: ~35 min; Verified how: vitest data package, biome, tsc; Wasted time on: test fixtures; Faster next time: a fixture helper; Perfect? no; Follow-up: visual proof pending.
