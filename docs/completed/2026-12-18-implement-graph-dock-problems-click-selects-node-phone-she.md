---
id: 2026-12-18-implement-graph-dock-problems-click-selects-node-phone-she
kind: implement
app: node-editor
title: graph dock: Problems click selects node, phone sheet, CI icon check
priority: 2
budget_min: 40
attempts: 0
status: completed
agent: impl-91
created: 2026-12-18T05:20:41.483Z
claimed: 2026-12-18T05:21:28.980Z
heartbeat: 2026-12-18T05:28:03.191Z
deadline: 2026-12-18T06:01:28.980Z
pr: https://github.com/Assembly-Point/apds/pull/176
completed: 2026-12-18T05:41:21.842Z
---

PR #176 (agent/graph-dock, route /design/app/irrigation). Two gaps found by ship-52 on 2026-12-18:
1. Problems click does not select the node. Repro: open /design/app/irrigation at 1280x900, scroll to the dock, click "order cannot connect to water" (Irrigation planner). After the click the inspector still says "Select a node to see its details". Expected: node selected and centred in view (NodeEditor `focus` prop via onFocusNode in apps/site/src/demo/GraphDemo.tsx). Check with scripts/shot.mjs --click-text and an --eval.
2. Phone (390x800) bottom sheet not done: dock should start collapsed to its tab strip; a tab tap opens it as a sheet over the lower half; tap again or the close button collapses it.
Also: the PR's CI `check` job reports an icon-less Button in packages/charts/src/NodeEditorPanel.tsx that does not reproduce locally (no Button in that file). Find the source in CI logs first (run 50231139276).
Height fix already on the branch (canvas = 60 percent of window height, dock 220 px).

## Log

- 05:28 centre fix, phone sheet coded; biome/tsc/build next
## Retro

Done.
