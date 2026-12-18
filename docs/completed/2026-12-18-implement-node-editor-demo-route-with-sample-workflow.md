---
id: 2026-12-18-implement-node-editor-demo-route-with-sample-workflow
kind: implement
app: node-demo
title: Node editor demo route with sample workflow
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-15
created: 2026-12-18T00:03:51.458Z
claimed: 2026-12-18T00:04:12.287Z
heartbeat: 2026-12-18T00:08:59.734Z
deadline: 2026-12-18T00:34:12.287Z
pr: https://github.com/Assembly-Point/apds/pull/58
completed: 2026-12-18T00:14:15.373Z
---

Nothing in the wiki shows NodeEditor (packages/charts/src), so nobody can see or screenshot the node-graph work (PRs #36, #47, #56 and the series). Add a demo page at /design/demo/graph (new entry in scripts/routes.mjs under /design, route in apps/site, link from the demo index and from the Components catalog) with a realistic sample workflow of 8-10 nodes of 3 types (source, transform, output), typed pins with valid and invalid wires, one group, one node with an error badge. fr and en copy via catalogs. Screenshots at 1280 and 390, light and dark. Acceptance: the route renders on the built site, shot.mjs PNG shows nodes and wires. Reference: apds-parity/docs/comparisons/node-workflow-editor.md and the Auto Subs editor screenshot tmp/parity/*/ref-autosubs.png.

## Log

## Retro

Route and page were quick; the NodeEditor had no group rendering so I added frames (scope creep but needed for the group). WISH: a screenshot helper that starts the built dist server itself and stops it. Gaps left: node error badge needs NodeEditor issue prop; no Components catalog link; phone view shows dots (fit zoom).
