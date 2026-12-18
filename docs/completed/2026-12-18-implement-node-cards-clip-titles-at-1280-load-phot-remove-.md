---
id: 2026-12-18-implement-node-cards-clip-titles-at-1280-load-phot-remove-
kind: implement
app: node-editor
title: Node cards clip titles at 1280 (Load phot..., Remove du...): size cards to content
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-38
created: 2026-12-18T01:17:11.576Z
claimed: 2026-12-18T01:26:48.217Z
heartbeat: 2026-12-18T01:34:00.359Z
deadline: 2026-12-18T02:01:48.217Z
pr: https://github.com/Assembly-Point/apds/pull/84
completed: 2026-12-18T01:35:05.984Z
---

Live /design/demo/graph at 1280 (tmp/parity/live-graph-1280.png): card headers cut their titles with ellipsis at the default fit (Load phot..., Remove du..., Name temp..., Export as...). Cards should be wide enough for their title (measure text, min width 160 px in graph units) or the title should wrap to two lines; title truncation at low zoom is fine but not at fit on desktop. Layout engine or demo positions may need more spacing. Acceptance: at 1280 every title in the sample graph is fully readable at fit; no overlap of cards or wires through card bodies. Files: packages/charts/src/NodeEditor.tsx, apps/site/src/demo/GraphDemo.tsx.

## Log

- 01:34 layout fixed at 1280 light; shots dark/390 taken, tsc running
- 01:28 analysis: titles clipped by fixed NODE_W=150 at fit k<1; need per-node width + sample re-layout
- 01:26 worktree created
## Retro

Built per-card width from the label (nodeWidth at fit zoom TITLE_K) and re-spaced the sample graph; the first try at 0.6 zoom was too narrow. Would check the fit zoom and the canvas width first. WISH: a script that prints fit zoom and card widths for a sample graph at a given viewport.
