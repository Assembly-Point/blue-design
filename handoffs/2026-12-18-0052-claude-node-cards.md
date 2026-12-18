# Node cards: icon, title, labelled typed pins, type colours, status and issue badges

## Asked
Make /design/demo/graph nodes look like the Auto Subs reference (task node-cards, taskq impl-22).

## Plan
- [x] NodeEditor: header icon by kind, pin labels both sides, type colours (pins, wires; mismatch wires dashed red)
- [x] Status badge (idle, running, done, error) and issue badge from validateGraph (`issues` prop)
- [x] Body strip with `preview` text or `renderBody` render prop
- [x] Catalog keys fr and en; test for typeColor and STATUS_COLOR
- [x] Visual check light, dark at 1280; mobile 390 checked (still tiny, see follow-up)

## Decisions
- Base: origin/main (PR #58 already merged).
- Only --ap-* tokens; no hex in the node code.

## Files touched
packages/charts/src/NodeEditor.tsx, graphModel.ts, nodeStyle.ts, nodeStyle.test.ts, catalog.ts, apps/site/src/demo/GraphDemo.tsx, CHANGELOG.md

## Retro
- Verified: vitest packages/charts (81 pass), tsc, screenshots 1280 light and dark, 390.
- Not verified: scripts/check.mjs and full biome on all files (see PR).
- Follow-up: on a 390 wide screen fitView leaves the graph at dot detail (k < 0.45); a mobile fit needs its own pass.
- WISH: the tokenade image dedup blocked re-reading a reference PNG, so a JPEG copy was needed.
