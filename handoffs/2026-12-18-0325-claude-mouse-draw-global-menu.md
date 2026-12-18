# Mouse page: draw with smoothing, interpolation, prediction; right-click menu everywhere

## Asked

Make /design/demo/inputs/mouse much richer: click down to draw, with prediction, interpolation and smoothing, all settings. Ensure the right-click menu works everywhere in the app (follow blue-list and vvd-photo-metadata style).

## Plan

- [x] Stroke model (pure): smoothers (EMA, average, One Euro, string), interpolators (linear, quadratic, Catmull-Rom), prediction (velocity, acceleration, native), width, undo history, settings normalise
- [x] Model tests
- [x] Canvas painting, settings panel, page with SplitPane, canvas right-click menu, shortcuts
- [x] i18n fr/en for every new string
- [x] Right-click everywhere: main already had AppContextMenu (#137), so I dropped my own copy and added only what it lacked: the menu draws inside an open modal dialog (top layer)
- [x] Tests, biome, typecheck, look in a browser (phone and desktop, light and dark)
- [ ] PR, merge when green, watch Deploy

## Decisions

- Left button, touch and pen contact draw; right button is never a draw button, it opens the menu.
- The board has its own menu (useContextMenu + FloatingMenu), so AppContextMenu leaves it alone (it skips handled events).
- AppContextMenu now portals into the open `<dialog>` that holds the click; native dialogs sit in the top layer above any z-index.

## Files touched

- apps/site/src/inputs/MouseInput.tsx, shared.tsx, i18n.ts, mouse/* (model, curves, smoothing, predict, paint, DrawCanvas, SettingsPanel, i18n, tests)
- packages/commands: AppContextMenu.tsx (+ test): dialog portal

## Changelog line

See CHANGELOG.md (two lines, 2026-12-18).

## Retro

Duration: about 90 min; Verified how: 26 model tests, dialog test, npm run check, Chromium screenshots (desktop dark, phone light), scripted right-click on link, field, dialog and board; Wasted time on: built a global menu that #137 had already landed (fetch main before designing a shared piece); onboarding gate hid the page in the first screenshot; Faster next time: git fetch and grep main for the feature name first, seed apds.onboarding.v1; Perfect? no; Follow-up: see OPEN.md
