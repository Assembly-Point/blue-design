---
id: 2026-12-17-implement-node-graph-inspector-issue-badges-run-status
kind: implement
app: node-editor
title: Node graph: inspector, issue badges, run status
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-18
created: 2026-12-17T23:14:49.261Z
claimed: 2026-12-18T00:15:54.657Z
heartbeat: 2026-12-18T00:24:05.359Z
deadline: 2026-12-18T00:45:54.657Z
pr: https://github.com/Assembly-Point/apds/pull/64
completed: 2026-12-18T00:25:00.425Z
---

Series 4/5 for the Blue Design NodeEditor: inspector side panel, validation badges, run status.

Gap: NodeEditor shows nodes only. No inspector, no issue badges on pins, no per-node run state. Reference: autosubs-studio.js (renderRight, fieldHtml, portsHtml, renderIssueBadges, blinkBroken, applyStatus, failedNodes, renderBottom).

Do:
- Optional `inspector` slot: when a node is selected, NodeEditor renders (or calls `renderInspector(node)` for) a side panel, using SplitPane from @blue-design/ui so it is resizable and stacks on phones.
- Pins with an error from validateGraph (series 1) get a red ring and a tooltip with the message. Warnings get an amber ring.
- Optional `status` prop: map nodeId -> "idle" | "running" | "done" | "failed" with a coloured header and a text label (not colour only).

Acceptance: a Vitest test for the status-to-label mapping (values). Screenshot with one failed node and one selected node, at 1280 and 390 px, light and dark, into tmp/.
Files: packages/charts/src/NodeEditor.tsx, a new small file for the status badge, packages/charts/src/variants.ts (demo only). Depends on series 1 (validateGraph). Wait if it is not merged yet: post a beat note and fail with reason if blocked over 10 minutes.

## Log

- 00:24 inspector always mounted (fix blank canvas), reshot
- 00:22 shots 1280/390/dark
- 00:21 wired, check ok, build done; tsc running; next screenshots
- 00:19 catalog, nodeStatus(+test), NodeInspector written; wiring NodeEditor
- 00:16 worktree on graph-demo, npm ci running
## Retro

Did: inspector, rings, status, demo, shots. Would do differently: refit canvas on resize; check phone layout earlier; run tsc after the final edit. WISH: a shot.mjs option to wait for a selector and a click that targets SVG nodes (click-text missed in the first try).
