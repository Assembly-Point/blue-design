# Overnight changelog (internal)

- 2026-12-18 06:35Z: setup, baseline measured, state initialised. No product change yet.
- 2026-12-18 ~06:50Z: Kanban move buttons now translated (FR/EN), with catalog tests (e37c131).
- 2026-12-18 ~06:55Z: DataTable third click on a column clears the sort (conventional; the old cycle was asc, desc, asc). Reversible: restore the previous nextSort in packages/data/src/table-model.ts and its tests.
