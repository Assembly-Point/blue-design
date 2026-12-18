---
id: 2026-12-17-implement-photo-grid-with-multi-select-and-keyboard-select
kind: implement
app: data
title: Photo grid with multi-select and keyboard selection
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-9
created: 2026-12-17T23:24:32.807Z
claimed: 2026-12-17T23:37:29.479Z
heartbeat: 2026-12-17T23:42:17.409Z
deadline: 2026-12-18T00:07:29.479Z
pr: https://github.com/Assembly-Point/apds/pull/46
completed: 2026-12-17T23:43:36.517Z
---

# Photo grid with multi-select and keyboard (Blue Design)

Reference: vvd-photo-metadata `src/vvd_photo/web/static/app.js` (tree list and thumbnail list, lines 9829 to 10120) and `style.css`.
Gap: Blue Design has no thumbnail grid component. `packages/data/src/CardGrid.tsx` is the nearest.

Do: extend `packages/data/src/CardGrid.tsx` with an optional selection mode: click, shift-click range, ctrl-click toggle, arrow-key focus, Enter to open, and a selection count in `TableToolbar`. Pure selection logic goes in a new `packages/data/src/grid-selection.ts` with tests in `grid-selection.test.ts`.

Acceptance:
- `grid-selection.test.ts` asserts range and toggle results for given item lists (no DOM).
- `npx biome check --write` passes on changed files.
- Screenshot of the demo grid at `https://alderoberge.com/design/demo/data` (1280 and 390 px) shows the selection state.

## Log

- 23:42 build ok, serving dist 5187, shooting
- 23:40 CardGrid selectable + catalog done; running checks
- 23:39 grid-selection.ts + test written; next CardGrid + catalog
- 23:37 read CardGrid, worktree ready, npm ci running
## Retro

Built grid-selection.ts (pure rules, 15 tests) and CardGrid selectable mode, i18n fr/en, demo variant. Not done: visual proof at 1280/390 (could not find the variant route on the local build). WISH: shot.mjs --variant <id> or a route list for components/variants. WISH: a doc listing which URL renders each variant.
