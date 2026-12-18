# Node editor bottom panel (impl-28)

## Asked
Task `2026-12-18-implement-node-editor-bottom-panel-tabs-problems-execution`: tabbed panel under the node graph (Problems with count, Execution, Logs). Inspector already existed in NodeEditor (SplitPane), so not rebuilt.

## Plan
- [x] Panel in its own file, packages/charts/src/NodeEditorPanel.tsx (no edits to NodeEditor.tsx, to avoid conflicts with #67, #68, #71)
- [x] LineTabs label widened to ReactNode so the count is a real badge
- [x] Catalog keys fr and en; site sample logs replace the old issue list
- [x] Test: NodeEditorPanel.test.tsx (count, run order and durations, log order)
- [x] Screenshots /design/demo/graph 1280 light and 390 (tmp/, not committed)

## Decisions
- Panel is stacked under the canvas, not a vertical SplitPane (fixed canvas height made a split fragile). Open gap.
- Durations and logs are app data passed in; the demo supplies sample values.

## Files touched
- packages/charts/src/NodeEditorPanel.tsx, NodeEditorPanel.test.tsx (new)
- packages/charts/src/catalog.ts, index.ts
- packages/ui/src/Tabs.tsx (label type only)
- apps/site/src/demo/GraphDemo.tsx, apps/site/src/i18n.ts
- CHANGELOG.md

## Changelog line
Node graph has a panel under the canvas with Problems (count badge), Execution and Logs.

## Retro
- Duration: about 35 min. Verified: vitest (charts, ui), tsc, biome, check.mjs, build, screenshots 1280 light and 390.
- Wasted time on: a bad node script that corrupted i18n.ts (restored from HEAD in own worktree).
- Not verified: dark screenshot inspected only for render; 390 footer overlap is the open #70 fix.
