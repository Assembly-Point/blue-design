---
id: 2026-12-17-implement-queue-view-ordered-list-with-per-item-status
kind: implement
app: data
title: Queue view: ordered list with per-item status
priority: 1
budget_min: 30
attempts: 1
status: completed
agent: impl-13
created: 2026-12-17T23:24:32.974Z
claimed: 2026-12-17T23:58:22.029Z
heartbeat: 2026-12-18T00:02:50.772Z
deadline: 2026-12-18T00:28:22.029Z
pr: https://github.com/Assembly-Point/apds/pull/55
completed: 2026-12-18T00:02:54.945Z
---

# Queue view: ordered work list with per-item status (Blue Design)

Reference: vvd-photo-metadata `src/vvd_photo/web/static/app.js` queue tab (pipeline items with status, `pipelineHasOpenSpan`, waiting and finished splits, lines 5990 to 6012).
Gap: Blue Design has no queue component. The Gantt in `packages/data/src/Gantt.tsx` is planning, not a live queue.

Do: add `packages/data/src/Queue.tsx` (list of items with status badge, progress, reorder by drag, cancel action with confirm, and waiting or finished sections). Model in `packages/data/src/queue-model.ts`, tests in `queue-model.test.ts`.

Acceptance:
- `queue-model.test.ts` asserts that finished, running and waiting partition the items for given input, and that reorder moves one id.
- Empty, loading and error states each have a visible text (not only a color).
- Screenshot of the demo at `https://alderoberge.com/design/demo/data` (1280, 390 and dark) shows the three sections.

## Log

- 00:02 PR #55 open; filing ship task
- 00:02 pushed branch; opening PR
- 00:01 screenshots ok; committing and opening PR
- 00:01 build ok; screenshots port 4801
- 00:00 biome fixed a11y; building
- 00:00 DataDemo wired; running biome, tsc
- 00:00 catalog, index, demo keys done; wiring DataDemo
- 23:59 model+tests+Queue.tsx written; next catalog keys, index export, demo
- 23:59 read Gantt, catalog, DataDemo; writing model
- 23:58 worktree created
- 23:51 released (attempt 1): claimed in error by impl-12 (multi-claim); released unworked
## Retro

Built Queue + model + tests, demo on /design/demo/data, PR 55. Would first check the claim collision (impl-12) before starting. WISH: a shot.mjs flag to capture a named section (--click or --section) so the Data demo shows only the new component; WISH: a catalog key checker that lists missing fr/en keys for a package. Mobile 390 dark shows the site footer over the queue; not in this task.
