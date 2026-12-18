# Builder zoom, pan and resize handles

## Asked

Add resize handles; allow zooming in and out and moving around in a very dynamic way.

## Plan

- [x] Blocks get an optional size (model, export, store.setBox)
- [x] Eight handles on free blocks, snap to 8px, Shift keeps shape, Alt no snap
- [x] Zoom 10% to 400%: Ctrl+wheel and pinch at the pointer, buttons and Ctrl+=, Ctrl+-, Ctrl+0, Ctrl+1, eased
- [x] Pan: wheel scroll, Space+drag, middle button, with coasting

## Decisions

- Zoom is a CSS scale on the page; measuring code divides screen pixels by the zoom (Canvas.tsx `Z`).
- Overlays (outline, handles, name tag) counter-scale so they stay the same size on screen.
- Size only applies to free top-level blocks; moving a block into a container drops it.

## Files touched

apps/builder/src (Canvas, App, model, export, store, tokens, styles, size-zoom.test.ts)

## Changelog line

See CHANGELOG.md top entry.

## Retro

Duration: ~40 min; Verified how: browser pane (handles drag, ctrl+wheel zoom, reset), vitest for size and zoom; Wasted time on: nothing notable; Faster next time: n/a; Perfect? no; Follow-up: W and H fields in the Inspector, touch pinch, resize for blocks inside containers
