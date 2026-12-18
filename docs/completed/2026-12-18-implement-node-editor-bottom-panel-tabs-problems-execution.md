---
id: 2026-12-18-implement-node-editor-bottom-panel-tabs-problems-execution
kind: implement
app: node-editor
title: Node editor bottom panel: tabs Problems, Execution, Logs and inspector with node details
priority: 1
budget_min: 35
attempts: 1
status: completed
agent: impl-28
created: 2026-12-18T00:14:50.898Z
claimed: 2026-12-18T00:46:14.649Z
heartbeat: 2026-12-18T00:54:25.858Z
deadline: 2026-12-18T01:21:14.649Z
pr: https://github.com/Assembly-Point/apds/pull/74
completed: 2026-12-18T00:54:51.308Z
---

Add a NodeEditorPanel (tabbed: Problems with count badge from validateGraph, Execution timeline per node with status and duration, Logs) docked under the canvas, and a right inspector showing the selected node's name, pins, parameters and connection count (reuse the Inspector patterns in packages/ui if any). Resizable with SplitPane from @blue-design/ui. Acceptance: /design/demo/graph shows the panel with at least 3 problems or logs rows and the inspector for a selected node. Reference screenshot: apds-parity/tmp/parity/2026-12-17-scout-phototech-live-re-scout-grid-queue-editor-auto-s/ref-autosubs.png (Auto Subs editor in phototech). Current Blue Design result: /design/demo/graph (blue-design-graph-demo/tmp/graph-1280.png): plain grey boxes, unlabeled pins, no colour by type. Code: packages/charts/src/NodeEditor.tsx, graphModel.ts, demo in apps/site/src/demo.

## Log

- 00:54 rebased on #67, tsc and tests
- 00:52 visual ok; adding count badge (LineTabs label ReactNode)
- 00:50 i18n fixed, writing test
- 00:49 panel + demo written, wiring i18n
- 00:47 read task, starting worktree
- 00:38 released (attempt 1): impl-24 claimed by mistake: --id mobile is not supported by taskq claim, fallback --app node-editor took this task instead of the mobile one. Released unworked.
## Retro

Would check main for #67 and #68 before starting: the inspector already existed, and a shell script corrupted i18n.ts (restored from HEAD). WISH: taskq claim --id should accept a task id prefix; a shot.mjs --serve option would save the server dance. Verified vitest, tsc, biome, check.mjs, build, screenshots 1280 and 390 light, 1280 dark.
