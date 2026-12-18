# Node graph: inspector, issue badges, run status (impl-18)

## Asked

Series 4/5 of the Blue Design NodeEditor parity loop: inspector side panel, pin issue rings, per-node run status.

## Plan

- [x] Worktree on agent/graph-demo (PR #58 not merged yet) and npm ci
- [x] nodeStatus.ts (+ test): status and issue keys, token colours
- [x] NodeInspector.tsx: selected node, status text, issues
- [x] NodeEditor: status and inspector props, pin rings with tooltip, node ring, status label
- [x] Demo: GraphDemo passes status and inspector
- [x] Visual check 1280, 390, dark (tmp/graph-sel-*.png)

## Decisions

- SplitPane is always mounted when `inspector` is on, so selecting a node does not remount the canvas (a remount left the canvas blank).
- Only input pins get rings (validator reports `pin` on inputs). Node-level issues ring the whole node.

## Files touched

packages/charts/src/{NodeEditor.tsx, NodeInspector.tsx, nodeStatus.ts, nodeStatus.test.ts, catalog.ts, index.ts}, packages/charts/package.json (adds @blue-design/ui), apps/site/src/demo/GraphDemo.tsx, CHANGELOG.md

## Changelog line

Node editor inspector panel, pin problem rings, run status text.

## Retro

- Duration: about 30 min.
- Verified how: vitest (nodeStatus, graphModel), scripts/check.mjs, tsc exit 0, build, screenshots at 1280, 390 and dark.
- Not perfect: the canvas is not refit when the split changes width, so it stays small after a node is selected. At 390 wide the nodes fall to dot detail, so the labels are hidden.
- Follow-up: refit on resize; phone layout check of the inspector below the canvas.
