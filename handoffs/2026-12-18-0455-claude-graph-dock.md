# Graph bottom dock: History tab
## Asked
Task graph-bottom-dock (node-editor): bottom dock tabs Problems, Run log, History on the node graph.
## Plan
- [x] Check origin/main: Problems, Execution and Logs tabs already exist (NodeEditorPanel, #74). History was missing.
- [x] restoreTo in graphModel (+ test)
- [x] History tab, controlled tab, past/onRestore props (+ tests)
- [x] NodeEditor onHistoryChange and restore props
- [x] GraphDemo: tab in URL (?dock=), restore wired
- [x] Problems click jumps to node (NodeEditor focus prop, test in NodeEditorPanel.test)
- [x] Dock is a vertical SplitPane (id graph-dock) under the canvas; canvas height = screen minus dock
- [x] Phone: tabs 44 px (min-h-11). Not done: collapse to a header-only bottom sheet
- [x] Screenshots: 1280 light problems, 1280 dark history, 390 light problems, 390 dark execution (tmp/dock-*.png)
- [ ] Not verified: problems click on screen (only unit test), phone bottom sheet collapse
## Decisions
- Tab order: Problems, Execution, Logs, History. Tabs are a URL state with no per-workflow memory yet.
## Files touched
packages/charts/src/{graphModel,NodeEditor,NodeEditorPanel,NodeEditorPanel.test,graphHistory.test,catalog}.ts(x), apps/site/src/demo/GraphDemo.tsx, CHANGELOG.md
## Changelog line
Added to CHANGELOG.md (en + fr).
## Retro
Duration: about 30 min. Verified: vitest (8 tests), biome. Not verified: tsc, screenshots.
Wasted time on: npm ci in a fresh worktree; tokenade folding of file reads.
Follow-up: see OPEN.md.
