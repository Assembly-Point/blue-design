# Graph on phone: full-width canvas and inspector bottom sheet
## Asked
Task 2026-12-18-implement-graph-on-phone-full-width-canvas-and-inspector-a (impl-53, from docs/comparisons/node-rescout-3.md gap 2).

## Plan
- [x] Worktree agent/graph-phone-sheet on origin/main
- [x] NodeSheet.tsx: bottom sheet, drag handle, close, Escape, 60vh, focus in and back
- [x] NodeEditor.tsx: below 768 px full-width canvas plus sheet and Inspect button; wide SplitPane unchanged
- [x] i18n keys Inspector.Open / Inspector.Close (fr and en)
- [x] NodeSheet.test.tsx
- [ ] Toolbar overflow into one "more" menu (not done, out of time budget)

## Decisions
- Sheet opens on node select below 768 px; Inspect button opens it with no selection (empty state).
- Focus returns to the element focused before the sheet opened (node or Inspect button).

## Files touched
- packages/charts/src/NodeSheet.tsx (new), NodeSheet.test.tsx (new)
- packages/charts/src/NodeEditor.tsx, catalog.ts
- CHANGELOG.md, this file

## Changelog line
Phone graph: full-width canvas, inspector as bottom sheet with Inspect button.

## Retro
- Duration: about 20 min.
- Verified how: vitest (NodeSheet 4 tests), tsc, check.mjs, check-layers, build, shot.mjs 390 closed/selected/dark and 1280 light/dark.
- Wasted time on: Read dedup hook refused to show PNGs byte-identical to earlier reads; --eval selection did not open the sheet, --click-text did.
- Faster next time: shot.mjs --click ".apc-svg [tabindex='0']" or --click-text on node title; a route flag for the phone sheet.
- Follow-up: toolbar overflow "more" menu at 390 px still open.
