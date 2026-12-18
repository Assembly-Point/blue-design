# Mouse page: draw with smoothing, interpolation, prediction; right-click menu everywhere

## Asked

Make /design/demo/inputs/mouse much richer: click down to draw, with prediction, interpolation and smoothing, all settings. Ensure the right-click menu works everywhere in the app (follow blue-list and vvd-photo-metadata style).

## Plan

- [x] Stroke model (pure): smoothers (EMA, average, One Euro, string), interpolators (linear, quadratic, Catmull-Rom), prediction (velocity, acceleration, native), width, undo history, settings normalise
- [x] Model tests
- [x] Canvas painting, settings panel, page with SplitPane, canvas right-click menu, shortcuts
- [x] i18n fr/en for every new string
- [x] Global context menu in packages/commands (target-aware: link, image, selection, editable, page) rendered inside an open dialog when needed
- [x] Site wiring (Go to, theme, language, palette) and builder app
- [x] Tests, biome, typecheck, look in a browser (phone and desktop, light and dark)
- [ ] PR, merge when green, watch Deploy

## Decisions

- Left button, touch and pen contact draw; right button is never a draw button, it opens the menu.
- Right-click menu follows the commands ContextMenu look (nested submenus, shortcut hints, danger rows) and depends on what is under the pointer (blue-list rule). A more specific menu that calls preventDefault wins; Shift+right-click keeps the browser menu.
- Native `<dialog>` is in the top layer, so the global menu is portalled into the dialog that holds the target.

## Files touched

- apps/site/src/inputs/MouseInput.tsx, shared.tsx, i18n.ts, mouse/* (model, curves, smoothing, predict, paint, DrawCanvas, SettingsPanel, i18n, tests)
- packages/commands: globalMenu.ts, GlobalContextMenu.tsx (+ test), ContextMenu.tsx (focus fix), i18n.ts, index.ts
- apps/site/src/SiteContextMenu.tsx, Layout.tsx, i18n.ts; apps/builder main.tsx and package.json; package-lock.json

## Changelog line

See CHANGELOG.md (three lines, 2026-12-18).

## Retro

Duration: about 70 min; Verified how: 26 model tests, 16 menu tests, npm run check (1379 tests), Chromium screenshots on desktop dark and phone light, scripted right-click on page, link, field, modal dialog and board; Wasted time on: onboarding gate hid the page in my first screenshot, repo Playwright had no browser (use the global one); Faster next time: seed apds.onboarding.v1 in localStorage first; Perfect? no; Follow-up: see OPEN.md
