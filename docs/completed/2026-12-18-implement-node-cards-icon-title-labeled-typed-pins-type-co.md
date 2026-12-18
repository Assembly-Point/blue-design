---
id: 2026-12-18-implement-node-cards-icon-title-labeled-typed-pins-type-co
kind: implement
app: node-editor
title: Node cards: icon, title, labeled typed pins, type colours, status badge, preview body
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-22
created: 2026-12-18T00:14:50.611Z
claimed: 2026-12-18T00:33:54.344Z
heartbeat: 2026-12-18T00:38:59.424Z
deadline: 2026-12-18T01:08:54.344Z
pr: https://github.com/Assembly-Point/apds/pull/68
completed: 2026-12-18T00:39:29.240Z
---

Make each node look like the reference cards: header with category colour and icon, pin labels on both sides, pin and wire colour by data type (use --ap-* tokens, no hex), a small body area (preview text or thumbnail slot via a render prop), a status badge (idle, running, done, error) and an issue badge from validateGraph. Add an issues prop to NodeEditor. Acceptance: /design/demo/graph screenshot shows labeled pins, coloured wires per type, one node with an error badge, one running. Reference screenshot: apds-parity/tmp/parity/2026-12-17-scout-phototech-live-re-scout-grid-queue-editor-auto-s/ref-autosubs.png (Auto Subs editor in phototech). Current Blue Design result: /design/demo/graph (blue-design-graph-demo/tmp/graph-1280.png): plain grey boxes, unlabeled pins, no colour by type. Code: packages/charts/src/NodeEditor.tsx, graphModel.ts, demo in apps/site/src/demo.

## Log

## Retro

Would do differently: check the reference PNG before coding (image dedup hid it at first; a JPEG copy worked). Would split the mobile fit into its own task. WISH: a taskq flag to keep the heartbeat automatic during long builds.
