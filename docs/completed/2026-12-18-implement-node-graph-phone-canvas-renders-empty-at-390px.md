---
id: 2026-12-18-implement-node-graph-phone-canvas-renders-empty-at-390px
kind: implement
app: node-editor
title: node graph phone canvas renders empty at 390px
priority: 1
budget_min: 30
attempts: 0
status: superseded
agent: 
created: 2026-12-18T01:09:49.916Z
claimed: 
heartbeat: 
deadline: 
pr: 
---

Live check after PR 72 (squash-merged, Deploy success): at 390 px, /design/demo/graph shows the dotted canvas box with no nodes or edges; at 1280 px the same route draws all nodes. Possibly the canvas fit/size is 0 on first paint at phone widths, or the box sits under the fixed status and nav bars. Also a 401 console error on the page (check whether pre-existing). Repro: node scripts/shot.mjs https://alderoberge.com/design/demo/graph out.png --w 390 --wait 3000.

## Log

## Retro
