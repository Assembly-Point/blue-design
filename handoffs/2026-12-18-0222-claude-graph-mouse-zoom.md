# Mouse wheel zoom on the graph demo

## Asked

Alex: "allow zooming using mouse in https://alderoberge.com/design/demo/graph"

## Plan

- [x] Read the node editor zoom path (ZoomPan, NodeEditor, zoom.ts)
- [x] ZoomPan: optional `plainWheel` prop, so a plain wheel zooms the graph (Ctrl+wheel still zooms)
- [x] NodeEditor passes `plainWheel` (only the node graph; XY charts keep Ctrl+wheel)
- [x] Unit test for ZoomPan wheel behaviour (outcome: onZoom called with a factor, direction correct)
- [x] npx biome check on changed files, typecheck, charts tests
- [x] Changelog line, commit on claude/project-thread-08rx98, push, PR

## Decisions

- The graph already zooms with Ctrl+wheel, and the shared ZoomPan leaves a plain wheel to page scroll on purpose. Read as "zoom with the mouse wheel", the fix is to let the plain wheel zoom the node graph only. Charts keep the old rule.
- Work on the current branch claude/project-thread-08rx98 (the session's assigned branch), not a worktree, because the tree is clean.
- Trade-off: while the pointer is over the graph, the wheel no longer scrolls the page. Revert by dropping the prop in NodeEditor.

## Files touched

- packages/charts/src/ZoomPan.tsx (plainWheel prop)
- packages/charts/src/NodeEditor.tsx (passes plainWheel)
- packages/charts/src/ZoomPan.test.tsx (new)
- CHANGELOG.md

## Changelog line

Use the mouse wheel to zoom in and out of the node graph.
  fr: Utilisez la molette de la souris pour zoomer et dézoomer dans le graphe de nœuds.

## Retro

Duration: about 10 min; Verified how: 4 ZoomPan wheel tests and zoom/NodeEditorPanel tests with vitest, tsc --noEmit, biome; not checked in a browser at phone or desktop width; Wasted time on: none; Faster next time: n/a; Perfect? no; Follow-up: look at https://alderoberge.com/design/demo/graph after deploy (wheel zooms, page scrolls outside the graph).
