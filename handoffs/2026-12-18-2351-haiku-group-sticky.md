# Grouped table: group label stays visible when scrolled sideways (390 px)

Agent: impl-81 (haiku). Task: 2026-12-18-implement-grouped-table-group-header-label-stays-visible-w. Branch agent/group-sticky.

## Asked
Group header label ('To do 12') scrolls out of view sideways at 390 px. Make it sticky left, opaque token background, keep count visible.

## Plan
- [x] Read DataTable group row (packages/data/src/DataTable.tsx)
- [x] Sticky group cell: `sticky left-0 bg-panel`
- [x] Vitest outcome test (DataTable.test.tsx)
- [x] Checks, changelog (en + fr)
- [x] Proof shots 390 light/dark before/after, 1280 once
- [x] PR, ship task, taskq done

## Decisions
- Sticky inner div (inline-flex, bg-panel) inside the group td: the td spans the row so it cannot move itself.

## Files touched
- packages/data/src/DataTable.tsx
- packages/data/src/DataTable.test.tsx
- CHANGELOG.md
- handoffs/2026-12-18-2351-haiku-group-sticky.md

## Changelog line
Grouped tables keep the group label and count visible when scrolled sideways on a phone.

## Retro
- Duration: ~15 min. Verified how: vitest (6 tests pass), proof shots at 390 light+dark and 1280, looked at (tmp/group-*.png). Sticky moved to an inner div: a td as wide as the row cannot stick.
- Wasted time on: reading compacted tool output for table-parts.tsx.
- Faster next time: a route for the grouped DataTable in scripts/routes.mjs.
