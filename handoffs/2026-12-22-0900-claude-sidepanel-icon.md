# SidePanel resizes down to icons

## Asked

"make SidePanel be able to be resized so much that it iconifies."

## Plan

- [x] drag and keys collapse to the icon rail, and reopen
- [x] tests, checks, screenshot
- [x] PR

## Decisions

- Snap point is halfway between the minimum width (180) and the rail (72).
- Collapsing by drag keeps the width held when the drag began, so Expand restores it.
- The divider moved to its own file (SidePanel.tsx was over 400 lines).

## Files touched

- packages/ui/src/SidePanelHandle.tsx, SidePanel.tsx, sidePanelState.ts, SidePanel.test.tsx

## Changelog line

The side menu now turns into icons when you drag its edge far enough in.
  fr: Le menu latéral se réduit maintenant en icônes quand vous glissez son bord assez loin.

## Retro

Duration: ~30 min; Verified how: vitest, scripts/check.mjs, Playwright mouse drag; Wasted time on: jsdom pointer capture; Faster next time: stub setPointerCapture in drag tests; Perfect? yes; Follow-up: none
