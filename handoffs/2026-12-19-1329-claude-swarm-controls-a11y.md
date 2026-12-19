# Swarm iteration 1: control behaviour and accessibility fixes

## Asked

Alex: run a 10-agent Haiku audit of Blue Design and start shipping the safest high-impact fixes (thread "Improve Blue Design system").

## Plan

- [x] Switch: a caller's onClick no longer replaces the toggle (chain it; preventDefault cancels)
- [x] Button: accept a React 19 `ref` and merge it with the label-width ref (it used to overwrite it)
- [x] Dropdown: focus follows the highlighted item, Home/End, focus returns to the trigger on Escape or choice
- [x] Snackbar errors use role=alert like the toast and rail variants
- [x] FacetBar chips and Clear button: 24 px minimum target on desktop (WCAG 2.5.8)
- [x] Tests: packages/ui/src/controls-a11y.test.tsx, ToastHost.test.tsx

## Decisions

- Dropdown keeps its own markup (no switch to MenuList yet): smallest change that fixes the focus defects.
- Focus only moves into the menu when it was opened or moved by keyboard, so a mouse open does not steal focus.

## Files touched

- packages/ui/src/Button.tsx, Switch.tsx, Dropdown.tsx, controls-a11y.test.tsx
- packages/feedback/src/ToastHost.tsx, ToastHost.test.tsx
- packages/data/src/FacetBar.tsx

## Changelog line

Menus, switches and notices: arrow keys now move focus through a menu and Escape returns you to its button, switches keep working when an app adds its own click handler, error snackbars are read out at once, and table filter chips are easier to hit.
  fr: Menus, interrupteurs et avis : les flèches déplacent le focus dans un menu et Échap ramène à son bouton, les interrupteurs fonctionnent même quand une app ajoute son propre clic, les erreurs en barre sont lues tout de suite, et les puces de filtre des tables sont plus faciles à toucher.

## Retro

Duration: 20 min; Verified how: vitest (ui, feedback ToastHost, all of packages/data: 354 tests), tsc, biome; Wasted time on: nothing; Faster next time: n/a; Perfect? no; Follow-up: Nav.tsx tab focus and phone More sheet (swarm backlog A3, A4), no browser look at the menu focus ring.
