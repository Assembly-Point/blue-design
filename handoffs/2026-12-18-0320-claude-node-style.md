# Node cards in the vvd Studio style

## Asked

"i find this node view absolute dogshit, follow vvd-photo-metadata or vvd-lexique for nice nodes" (https://alderoberge.com/design/demo/graph).

## Plan

- [x] Read the vvd-photo-metadata Studio node CSS (autosubs-studio.js): gradient header from the category color, typed sockets, status dot, preview strip
- [x] Card: gradient header, icon tile, bold title, status dot, 22 px pin rows, 6.5 px pins
- [x] Card width from the title at 100 percent; title scales with the card (no more fixed 12 px title that ran into the dot)
- [x] Re-space the sample graph, update nodeTitle tests
- [ ] Not done: node status footer chip and preview body kept as they were

## Decisions

- Drops the "title legible at 45 percent zoom" trick (cards grew to 330 units and overlapped). At low zoom the whole card shrinks, like vvd Studio and ComfyUI.
- Geometry constants stay in graphModel.ts (NODE_W 210, HEAD 34, ROW 22).

## Files touched

- packages/charts/src: NodeEditor.tsx, NodeMinimap.tsx, graphModel.ts, nodeTitle.ts(+test), charts.css
- apps/site/src/demo/graphSample.ts, CHANGELOG.md

## Changelog line

Graph nodes have a new look: a colored header with an icon tile and a status dot, bigger typed pins and labels, and cards sized to their title so nothing is cut or overlaps.
  fr: Les nœuds du graphe ont un nouveau style : en-tête coloré avec une pastille d’icône et un point d’état, broches typées et libellés plus grands, et des cartes dimensionnées selon leur titre pour que rien ne soit coupé ni ne se chevauche.

## Retro

Duration: ; Verified how: tsc, vitest packages/charts (119), Playwright close-up of /design/demo/graph at 1440 px dark; Wasted time on: stale Vite module after rapid edits (restart the dev server); Faster next time: ; Perfect? no; Follow-up: phone and light mode look not checked yet; the two-line toolbar above the canvas is still heavy.
