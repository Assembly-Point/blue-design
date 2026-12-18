# Node graph: add-node library and context menus

## Asked

Series 3/5 of the parity loop: add a node from the editor and right-click menus on the Blue Design NodeEditor (task 2026-12-17-implement-node-graph-add-node-library-and-context-menus).

## Plan

- [x] library prop and add-node panel (double-click canvas, / key, edge insert)
- [x] right-click menus: canvas, node, wire, pin
- [x] pure logic filterLibrary and insertOnEdge with tests
- [ ] screenshots at 1280 and 390, light and dark (not captured, see Retro)

## Decisions

- Popups are plain absolutely-positioned panels in NodeMenus.tsx (not Dialog), so they sit inside the graph box.
- Copy and labels go through the charts catalog (fr first, en).

## Files touched

- packages/charts/src/NodeEditor.tsx, NodeMenus.tsx (new), graphModel.ts, graphModel.test.ts, catalog.ts, demos/componentDemos.tsx

## Changelog line

Node graphs: right-click for actions (add, duplicate, delete, insert on a wire, disconnect a pin), and a searchable add-node panel (double-click the canvas or press /).
fr: Graphes de nœuds : clic droit pour les actions (ajouter, dupliquer, supprimer, insérer sur un fil, détacher une broche), et un panneau de recherche pour ajouter un nœud (double-clic sur le canevas ou touche /).

## Retro

Duration: about 35 min; Verified how: vitest 75 charts tests, tsc, scripts/check.mjs, biome; Wasted time on: finding the route that renders the NodeEditor (the /design/demo page does not show it); Faster next time: a route list in the task body; Perfect? no; Follow-up: visual proof at 1280/390 light and dark.
