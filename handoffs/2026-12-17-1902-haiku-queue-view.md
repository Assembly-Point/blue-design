# Queue view (parity task: data)

Task: 2026-12-17-implement-queue-view-ordered-list-with-per-item-status (agent impl-13)

## Asked

Queue component in @blue-design/data: ordered list with per-item status, reorder, cancel with confirm, waiting and finished sections. Empty, loading and error states with text.

## Plan

- [x] queue-model.ts (partition, move, cancel) + tests
- [x] Queue.tsx with catalog keys fr and en
- [x] Demo on /design/demo/data (DataDemo.tsx), demo keys fr and en
- [x] Build, screenshots 1280 and 390, light and dark

## Decisions

- Reorder via up and down buttons and HTML drag on waiting items.
- Cancel removes the item after a second click (no window.confirm).

## Files touched

- packages/data/src/Queue.tsx, queue-model.ts, queue-model.test.ts
- packages/data/src/catalog.ts, index.ts
- apps/site/src/demo/DataDemo.tsx, catalog.demos.ts
- CHANGELOG.md

## Changelog line

Work queue in the data package with status, progress, moves and confirmed cancel (fr included).

## Retro

- Duration: about 30 minutes
- Verified how: vitest (queue-model), scripts/check.mjs, biome, tsc, build, shot.mjs at 1280 and 390 light and dark.
- Wasted time on: claim collided with another agent (released, reclaimed).
- Faster next time: a catalog helper that lists the i18n keys for a new component.
- Perfect? no. Follow-up: no component tests for Queue rendering (only model tests); no drag test.
