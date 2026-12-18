# Mouse-wheel zoom on the graph demo

## Asked

Alex: "allow zooming using mouse in https://alderoberge.com/design/demo/graph" (repo: blue-design, which lives in Assembly-Point/apds under apps/site).

## Plan

- [x] Read GraphDemo.tsx, NodeEditor.tsx, ZoomPan.tsx, zoom.ts
- [ ] Add an opt-in `plainWheel` gate to zoom.ts, ZoomPan and NodeEditor (charts keep Ctrl+wheel)
- [ ] Turn it on in GraphDemo
- [ ] Unit test for the wheel gate, run vitest for zoom and check/typecheck
- [ ] Check in the browser at narrow and wide widths

## Decisions

- Shared gesture code (ZoomPan) gets a prop, default off, so XY charts and other views keep the Ctrl-only rule.
- Plain wheel over the graph zooms, so the page no longer scrolls while the pointer is over the canvas. Ctrl+wheel and pinch keep working.

## Files touched

-

## Changelog line

Mouse wheel zooms the graph demo, no Ctrl key needed.
  fr: La molette de la souris zoome dans la démo de graphe, sans besoin de la touche Ctrl.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
