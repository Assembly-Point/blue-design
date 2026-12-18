---
id: 2026-12-18-implement-node-graph-auto-layout-action-ranger-le-graphe
kind: implement
app: node-editor
title: Node graph: auto-layout action (Ranger le graphe)
priority: 2
budget_min: 30
attempts: 1
status: completed
agent: impl-75
created: 2026-12-18T00:36:45.040Z
claimed: 2026-12-18T04:18:29.946Z
heartbeat: 2026-12-18T04:18:58.745Z
deadline: 2026-12-18T04:48:29.946Z
pr: https://github.com/Assembly-Point/apds/pull/164
completed: 2026-12-18T04:24:57.718Z
---

# Node graph: auto-layout action ("Ranger le graphe")

Gap (med): the reference has a one-click tidy of the graph. APDS has no layout action, so a graph with 20 or more nodes stays messy after edits.
Reference: bottom-panel chip "Ranger le graphe" in `...\ref-autosubs-1280-light.png`.

Files: packages/charts/src/graphModel.ts (pure function `layoutGraph(g)`: left-to-right layered layout by wire depth, no overlap), packages/charts/src/NodeEditor.tsx (toolbar button with icon and label for screen readers).

Acceptance:
- layoutGraph is pure: same input gives same output (test), does not change node ids or wires.
- Layered: every wire goes from a lower column to a higher column in the output (test on the demo graph and a 100-node chain).
- Nodes do not overlap after layout (test with NODE_W and nodeHeight from graphModel).
- Undo restores the previous positions in one step (test via the existing undo store).
- Button is keyboard reachable and announced with its label.
Verify: biome, vitest on graphModel, screenshot at 1280 light before and after the button.

## Log

- 04:18 resumed in apds-graph-layout, rebasing on origin/main
- 04:17 released (attempt 1): Proof gate not met: 100-node stress-sample PNG missing (shot.mjs runs --click-text before --eval, and the eval picker switch did not take in the same run). Normal sample proof at 1280/390, light/dark, before/after is done and looked right. Code, tests, tsc, biome pass. Draft PR https://github.com/Assembly-Point/apds/pull/164 on agent/graph-layout (commit f69b1712). WISH: shot.mjs should accept an ordered action list (eval, wait, click) so state set by a picker is in place before a click.
- 04:15 normal sample OK; stress sample tidy not committed in shot, investigating (pure layout OK)
- 04:13 shots taken normal sample, reviewing
- 04:11 changelog+handoff done, build running
- 04:10 wired toolbar+editor, biome, tests running, tsc bg
- 04:09 layoutGraph + tests written
- 04:07 worktree made, npm ci running
## Retro

Would have used the pre-eval poll loop from the start: select options render after mount, so a plain pre-eval missed. Label in en is 'Tidy graph', not 'Ranger le graphe': click-text needs the locale. At 390 the button is icon-only: use --click 'button[aria-label=...]'. WISH: shot.mjs should wait for a selector before --pre-eval, and accept --click-label to match aria-label.
