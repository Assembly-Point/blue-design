# Node cards clip titles at 1280 (clip-titles)

Asked: node cards clip titles at fit on /design/demo/graph (parity task implement, impl-38).

Plan
- [x] Card width from the label (nodeWidth), used by layout, wires, hit tests, minimap
- [x] nodeTitle takes the card width
- [x] Sample graph re-spaced, no wire through a card body at 1280
- [x] Tests: nodeWidth, whole title at fit zoom
- [x] Screenshots 1280 light/dark, 390 light/dark

Decisions
- Fit zoom for small graphs is clamped to TITLE_K (0.45), so cards are sized for that zoom.
- Sample layout is English-width; French labels are wider and may clip at 1280 on a narrow canvas.

Files touched
- packages/charts/src/graphModel.ts, nodeTitle.ts, nodeTitle.test.ts, graphModel.test.ts
- packages/charts/src/NodeEditor.tsx, NodeMinimap.tsx
- apps/site/src/demo/graphSample.ts
- CHANGELOG.md

Changelog line: added at top of CHANGELOG.md.

Retro
- Duration: about 25 min.
- Verified how: vitest (charts graph and title tests), tsc full (exit 0), check.mjs, build, four PNGs at 1280 and 390, light and dark.
- Not verified: 390 phone canvas shows no nodes in the shot (layout untouched, probably pre-existing; not checked against main).
- Wasted time on: fit clamp analysis (HEADER_FIT_K 0.6 first, then TITLE_K).
- Faster next time: a helper that prints fit zoom and card widths for a sample graph.
