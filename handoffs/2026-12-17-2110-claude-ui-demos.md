# Demos for @blue-design/ui pieces without one

## Asked

Add a demo for everything that does not have one.

## Plan

- [x] Inventory: @blue-design/ui exports not used in apps/demo: Slider, Switch, ListeningOrb, VvdIcon, useCopy/copyText, SidePanel
- [x] UiBasicsDemo.tsx: four Sections in the Showcase (Slider and Switch, Listening orb, VVD icons, Copy to clipboard)

## Decisions

- SidePanel not boxed: it is the site and demo navigation itself.
- Other packages (charts, data, feedback...) keep their own demos.tsx, not checked here.

## Files touched

- apps/demo/src/UiBasicsDemo.tsx, apps/demo/src/Showcase.tsx

## Retro

Duration: 15 min; Verified how: browser pane (sections render, 48 icons, orb, slider); copy shows Failed in the pane (clipboard denied there), not checked in a real browser; Perfect? no; Follow-up: audit demos of the other packages
