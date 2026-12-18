---
id: 2026-12-18-implement-node-editor-chrome-dot-grid-canvas-minimap-toolb
kind: implement
app: node-editor
title: Node editor chrome: dot grid canvas, minimap, toolbar (run, stop, undo, redo, fit)
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-23
created: 2026-12-18T00:14:50.757Z
claimed: 2026-12-18T00:37:25.510Z
heartbeat: 2026-12-18T00:39:48.795Z
deadline: 2026-12-18T01:12:25.510Z
pr: https://github.com/Assembly-Point/apds/pull/71
completed: 2026-12-18T00:45:43.843Z
---

Add to NodeEditor: dot-grid background that follows pan and zoom, a minimap (bottom right, click and drag to pan, shows nodes in category colours), and a top toolbar with Run, Run node, Stop, Undo, Redo, Fit, Zoom in and out, all with icons and fr/en labels; callbacks as props. Acceptance: /design/demo/graph screenshot at 1280 and 390 shows grid, minimap and toolbar; undo and redo work in the demo. Reference screenshot: apds-parity/tmp/parity/2026-12-17-scout-phototech-live-re-scout-grid-queue-editor-auto-s/ref-autosubs.png (Auto Subs editor in phototech). Current Blue Design result: /design/demo/graph (blue-design-graph-demo/tmp/graph-1280.png): plain grey boxes, unlabeled pins, no colour by type. Code: packages/charts/src/NodeEditor.tsx, graphModel.ts, demo in apps/site/src/demo.

## Log

## Retro

Would check taskq show for the body before reading the whole handoff; minimap was already built but Tailwind bottom-2 class was not generated, so inline style. WISH: a taskq show that prints only the body. WISH: a visual check on the merged result, not just the branch.
