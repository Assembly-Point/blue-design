# Node graph: auto-layout action (Ranger le graphe)

Task: 2026-12-18-implement-node-graph-auto-layout-action-ranger-le-graphe (apds-parity queue)
Agent: impl-73 (haiku). Branch agent/graph-layout.

## Asked
Tidy button for the node editor: layered left-to-right layout, no overlap, pure, one undo step.

## Plan
- [x] layoutGraph pure module (graphLayout.ts) + tests
- [x] NodeToolbar button (icon Network, label i18n fr/en), wired in NodeEditor with fit after layout
- [x] biome, check.mjs, check-layers, vitest, tsc
- [ ] proof shots at /demo/graph (1280, 390, light, dark; before/after click; 100-node sample)

## Decisions
- Column = longest wire depth from sources; order inside a column = current y order (stable).
- Cycle: layout returns the same graph (button does nothing).
- Groups keep membership; frames are not re-fitted around moved members (known gap).

## Files touched
- packages/charts/src/graphLayout.ts, graphLayout.test.ts (new)
- packages/charts/src/NodeEditor.tsx, NodeToolbar.tsx, catalog.ts
- CHANGELOG.md

## Changelog line
Tidy graph button (fr/en) in CHANGELOG.md.

## Retro
Duration: about 25 min. Verified how: vitest (6 new, 42 with touched files), biome, check.mjs, check-layers, tsc.
