# Photo grid with multi-select and keyboard selection

Agent: impl-9 (parity loop, implement task 2026-12-17-implement-photo-grid-with-multi-select-and-keyboard-select)

## Asked

Extend CardGrid (packages/data) with selection: click, shift range, ctrl toggle, arrow focus, Enter to open, selection count. Pure rules in grid-selection.ts with tests.

## Plan

- [x] grid-selection.ts (pure) + grid-selection.test.ts (15 tests)
- [x] CardGrid selectable mode (listbox, roving tabindex, Ctrl+A, Space toggle)
- [x] i18n keys Data.Cards.Selected.Count (fr and en)
- [x] demo variant data-card-grid-selectable
- [ ] screenshot at 1280 and 390 (not reached: could not locate the variant on the local build in time)

## Decisions

- Selection count sits in CardGrid's own toolbar, not TableToolbar (shared with DataTable).
- Plain arrow moves focus only; Shift+arrow extends the range; Space or Ctrl+Enter toggles.

## Files touched

packages/data/src/grid-selection.ts, grid-selection.test.ts, CardGrid.tsx, catalog.ts, demos/componentDemos.tsx, variants.ts, CHANGELOG.md, this file.

## Changelog line

Added (see CHANGELOG.md, 2026-12-17).

## Retro

- Duration: about 25 min.
- Verified how: vitest packages/data (94 pass), biome check on changed files, scripts/check.mjs ok, tsc (no output with 3 GB heap), vite build ok.
- Wasted time on: finding the variant gallery URL for the screenshot.
- Faster next time: a route list or a `shot.mjs --variant <id>` flag.
- Perfect? no. Follow-up: visual proof at 1280 and 390, light and dark.
