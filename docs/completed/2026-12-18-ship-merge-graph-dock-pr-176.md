---
id: 2026-12-18-ship-merge-graph-dock-pr-176
kind: ship
app: node-editor
title: merge graph-dock PR 176
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: orch
created: 2026-12-18T05:41:07.904Z
claimed: 2026-12-18T05:58:40.390Z
heartbeat: 2026-12-18T05:58:40.390Z
deadline: 2026-12-18T06:18:40.390Z
pr: 176
completed: 2026-12-18T05:58:49.885Z
---

PR https://github.com/Assembly-Point/apds/pull/176, branch agent/graph-dock, worktree C:\Users\demersa\Documents\GitHub\apds-graph-dock. CI green on c02dd1a5 (pull_request and workflow_dispatch). Proof: /design/app/irrigation 1280 and 390, light and dark (tmp/dock-*.png).

## Log

- 05:46 released (attempt 1): Not merged: phone dock tab does not open the sheet. At 390 px light and dark, clicking Problemes (click-text and eval on role=tab) leaves only the tab strip; no tabpanel body (NodeEditorPanel sheet branch). Desktop OK: History shows entry + restore button with icon; problem click selects and centres (node ~160 px right of canvas centre, not checked further). Rebased onto f58cc465 and force-pushed e3670d43; check.mjs, layers, i18n, tsc, charts tests (145), biome all green. Screens in apds-graph-dock/tmp/g-*.png. Fix the sheet open path, then re-ship.
- 05:42 rebased onto origin/main f58cc465
## Retro

superseded by ship-merge-graph-dock-pr-176-phone-sheet-fix-80c92f78 (same PR 176)
