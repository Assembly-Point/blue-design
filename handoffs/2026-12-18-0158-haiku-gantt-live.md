# Gantt live rows: running first, rolling window, show more
Task: 2026-12-18-implement-gantt-live-rows-running-first-rolling-window-cap (parity queue, impl-109)

## Asked
Gantt live rows like Phototech: running rows first, a rolling window of finished rows with a "show N more" control, pure model functions with outcome tests, stable rows while data changes.

## Plan
- [x] pure model: packages/data/src/gantt-live.ts (liveState, sortLiveRows, windowLiveRows, keepRowOrder)
- [x] outcome tests: gantt-live.test.ts (11 tests, 10-task fixture)
- [x] Gantt.tsx: optional finishedLimit prop, frozen row order, show-more button
- [x] i18n fr first and en: Data.Gantt.Live.ShowMore
- [x] farm schedule demo passes finishedLimit={4}
- [x] checks: vitest, biome, tsc, check.mjs, check-layers, check-i18n
- [ ] proof shots (1280 and 390, light and dark, fr)
- [ ] PR, ship task, taskq done

## Decisions
- Live mode is opt-in (finishedLimit set). Other Gantt users are unchanged.
- Running means start <= today <= end and progress < 1. Finished means progress 1 or end before today.
- In live mode the reader's sort applies inside the running group and inside the rest (the sort control keeps working).
- Row order freezes per filter, sort and task-id list. Date edits and live state changes do not reorder rows until those change.
- Not done: the "maintenant" ruler tick from the original task body (the orchestrator body did not require it).

## Files touched
- packages/data/src/gantt-live.ts, gantt-live.test.ts (new)
- packages/data/src/Gantt.tsx, catalog.ts
- apps/site/src/demo/FarmBoards.tsx
- CHANGELOG.md, handoffs/ (this file)

## Changelog line
The Gantt can show a live schedule: running tasks come first, only the most recent finished rows stay visible with a "Show N more" button, and rows keep their place while they start or end.
  fr: Le Gantt peut afficher un horaire en direct : les tâches en cours passent en premier, seules les tâches terminées les plus récentes restent visibles avec un bouton « Afficher N de plus », et les lignes gardent leur place quand elles commencent ou se terminent.

## Retro
Duration: about 35 min; Verified how: vitest (55 across Gantt files), tsc, repo checks; Wasted time on: a node -e shell script that mangled UTF-8 and control bytes (use Write for scripts); Faster next time: write scripts to files; Perfect? no; Follow-up: proof shots and the maintenant tick.
