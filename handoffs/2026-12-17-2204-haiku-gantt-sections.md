# Gantt: sections, sort, filter, subtasks

## Asked
Parity task `2026-12-17-implement-gantt-sections-sort-filter-subtasks` (impl-60). Blue List Gantt has sections, sort, filter, subtasks.

## Plan
- [x] Pure model: `gantt-sections.ts` (group, sort, filter, arrange subtasks, collapse, URL parsers)
- [x] `GanttFilters.tsx`: one icon row (search, sort cycle, tone cycle)
- [x] `Gantt.tsx`: section header rows (aria-expanded, Left/Right fold), indented subtasks, `?q=` `?sort=` `?tone=` in URL
- [x] fr/en keys in `packages/data/src/catalog.ts`; demo sections and subtask in `apps/site/src/demo/DataDemo.tsx`
- [x] Vitest: `gantt-sections.test.ts`, `Gantt.test.tsx` (sections, filter)
- [ ] Visual proof (shot.mjs, 1280 and 390, light and dark, expanded and collapsed)

## Decisions
- Collapse state stays in component state (not URL): cheap to add later.
- Sort and filter in URL with replaceState, like zoom.

## Files touched
packages/data/src/{gantt-sections.ts, gantt-sections.test.ts, GanttFilters.tsx, Gantt.tsx, Gantt.test.tsx, gantt-model.ts, catalog.ts}, apps/site/src/demo/{DataDemo.tsx, catalog.demos.ts}, CHANGELOG.md

## Changelog line
Timeline groups tasks into collapsible sections, sorts, filters and indents subtasks.

## Retro
Duration: about 25 min. Verified: Vitest (51 pass), tsc OK. Wasted time on: Gantt.tsx is over 400 lines already; the bar block re-indent made the diff large.
