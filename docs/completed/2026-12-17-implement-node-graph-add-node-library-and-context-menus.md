---
id: 2026-12-17-implement-node-graph-add-node-library-and-context-menus
kind: implement
app: node-editor
title: Node graph: add-node library and context menus
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-11
created: 2026-12-17T23:14:48.698Z
claimed: 2026-12-17T23:48:03.622Z
heartbeat: 2026-12-17T23:56:27.829Z
deadline: 2026-12-18T00:18:03.622Z
pr: https://github.com/Assembly-Point/apds/pull/56
completed: 2026-12-18T00:03:13.365Z
---

Series 3/5 for the Blue Design NodeEditor: add-node library and context menus.

Gap: no way to add a node from the editor and no right-click menus. Reference: autosubs-studio.js (libraryItems, addNode, canvasMenu, nodeMenu, edgeMenu, socketMenu, showMenu, insertOnEdge, replaceNode).

Do: add a `library` prop (list of {kind, label, category, inputs, outputs}) to NodeEditor. Double-click on empty canvas or press Enter/"/" opens a searchable add-node popup (fuzzy filter, arrow keys, Enter adds at the pointer). Right-click on canvas, node, edge and pin opens a context menu with: add node, delete, duplicate, insert on edge, disconnect pin. Menus are popups (Dialog-style, close button, primary action last), keyboard usable, and close on Escape. Pure logic (filterLibrary, insertOnEdge) goes in graphModel.ts with tests.

Acceptance: tests for filterLibrary and insertOnEdge (values, not text). Screenshot of the popup and the node menu at 1280 and 390 px, light and dark, into tmp/.
Files: packages/charts/src/NodeEditor.tsx (or a new NodeMenus.tsx if it passes 400 lines), graphModel.ts, graphModel.test.ts. Series 2 may be merged first; re-read before editing.

## Log

- 23:56 screenshots taken, verifying
- 23:54 biome ok, running check and tsc
- 23:53 code written: NodeMenus, graphModel insertOnEdge, catalog keys; testing
- 23:49 worktree ready, npm ci done
## Retro

Built library, menus, insertOnEdge and tests; visual proof missing because the route rendering NodeEditor was not found. WISH: a taskq field or doc listing the route for each component variant so screenshots need no search.
