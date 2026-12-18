# Graph demo page with sample workflow

## Asked

Task node-editor-demo-route-with-sample-workflow (taskq id 2026-12-18-implement-node-editor-demo-route-with-sample-workflow): demo page /design/demo/graph with a sample workflow, fr and en, shots at 1280 and 390, light and dark.

## Plan

- [x] sample graph (graphSample.ts) + test
- [x] GraphDemo page, route, nav leaf, routes.mjs, catalog keys
- [x] NodeEditor draws group frames
- [x] typecheck, biome, check.mjs, build, PNGs
- [ ] Components catalog link (not done, see Decisions)
- [ ] node-level error badge (not done, see Decisions)

## Decisions

- Problems are listed under the graph, not as a badge on the node: NodeEditor has no issue prop.
- No link from the Components catalog: packages/charts does not know site routes.

## Files touched

apps/site/src/demo/GraphDemo.tsx, graphSample.ts, graphSample.test.ts, routes.tsx; apps/site/src/demoPages.ts; apps/site/src/i18n.ts; packages/charts/src/NodeEditor.tsx; scripts/routes.mjs; CHANGELOG.md

## Changelog line

Nouvelle page de démo Graphe avec un flux d’exemple, groupes dessinés dans l’éditeur.

## Retro

- Verified: vitest (graphSample, graphModel), tsc full, biome, check.mjs, build, shots 1280/390 light and dark.
- Phone (390): fit view makes nodes dots (semantic zoom), so titles are hidden. Known gap.
