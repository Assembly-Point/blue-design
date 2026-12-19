# Nested popovers and the top layer

## Asked

Improve Blue Design until it can replace the apps' own UI libraries (swarm mission, 2026-12-19).

## Plan

- [x] Reproduce: a popover inside a popover closes its parent (3 tests failed)
- [x] `useLayer`: Escape and outside presses belong to the newest open panel
- [x] `useTopLayer`: panels are placed from the window, whatever their parent's backdrop-filter
- [x] Look at it in a browser: glass and default skins, light and dark, 1024 px and 375 px
- [x] Merge `main` in, so this PR carries #244 and #250 as well

## Decisions

- The Popover API is used in manual mode: the browser only lifts the panel, closing and focus stay ours.
- #244 and #250 conflicted with `main` and their CI could not run. This branch holds both and merges cleanly.

## Files touched

packages/ui/src: useLayer.ts, useTopLayer.ts, Popover.tsx, Tooltip.tsx, Combobox.tsx, nestedPopover.test.tsx. packages/tokens/src/tokens.css.

## Retro

- Verified how: tests, typecheck, real browser. The Tooltip was checked by tests only.
- Wasted time on: building Select, Popover and Tooltip while two other sessions did the same.
- Faster next time: list the open PRs right before building, not only at the start.
- Follow-up: move the bare `<select>` elements to `Select`.
