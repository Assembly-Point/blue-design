# Overnight changelog (internal)

- 2026-12-18 06:35Z: setup, baseline measured, state initialised. No product change yet.
- 2026-12-18 ~06:50Z: Kanban move buttons now translated (FR/EN), with catalog tests (e37c131).
- 2026-12-18 ~06:55Z: DataTable third click on a column clears the sort (conventional; the old cycle was asc, desc, asc). Reversible: restore the previous nextSort in packages/data/src/table-model.ts and its tests.
- 2026-12-18 ~07:05Z: removed 63 unreferenced demo i18n keys (internal, no product change). Item 6 found already fixed.
- 2026-12-18 ~07:40Z (run clock): Automations rules can be edited (pencil button), tests for the form round trip, changelog line added.
- Item 10 checked in source: More button already outside the tablist; needs axe run.
