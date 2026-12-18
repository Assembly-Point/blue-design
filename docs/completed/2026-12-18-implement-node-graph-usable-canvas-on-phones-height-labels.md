---
id: 2026-12-18-implement-node-graph-usable-canvas-on-phones-height-labels
kind: implement
app: node-editor
title: Node graph: usable canvas on phones (height, labels, footer overlap)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-26
created: 2026-12-18T00:36:44.209Z
claimed: 2026-12-18T00:39:20.151Z
heartbeat: 2026-12-18T00:47:36.776Z
deadline: 2026-12-18T01:09:20.151Z
pr: https://github.com/Assembly-Point/apds/pull/72
completed: 2026-12-18T00:47:48.385Z
---

# Node graph: usable canvas on phones

Gap (high): at 390 px the demo at /design/demo/graph (sample in packages/charts/src/demos/componentDemos.tsx:278) gives a canvas about 150 px tall. Fit view shows nodes as dots with no labels, and the bottom status bar overlaps the canvas. Reference: `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\2026-12-18-scout-re-scout-node-editor-live-design-demo-graph-vs-a\ref-autosubs-390-light.png` (tabs sit below the canvas, canvas keeps its height).
Screenshot of the gap: `...\blue-design-390-light.png` in the same folder.

Files: packages/charts/src/NodeEditor.tsx, packages/charts/src/zoom.ts (fit and semantic zoom thresholds), apps/site demo page that wraps the graph.

Acceptance:
- At 390 px width the canvas is at least 60vh tall, and fit view shows node titles (semantic zoom at least "title" level for a 6-node sample).
- The status bar does not cover the canvas (test: canvas bottom edge is above the status bar top).
- Unit test for the fit-zoom level choice (pure function in zoom.ts) with a 6-node and a 100-node graph.
- Screenshot at 390 light and dark saved to apds-parity tmp folder; a Haiku agent checks it looks right.
Verify: npx biome check --write on changed files; vitest for the touched files.

## Log

- 00:47 pushed branch, PR opened
- 00:46 rebased onto origin main, resolving conflicts in NodeEditor and GraphDemo
- 00:45 visual
- 00:44 counter-scaled
- 00:42 edits:
- 00:39 worktree created
## Retro

Retro:
