# Mouse page: draw with smoothing, interpolation, prediction; right-click menu everywhere

## Asked

Make /design/demo/inputs/mouse much richer: click down to draw, with prediction, interpolation and smoothing, all settings. Ensure the right-click menu works everywhere in the app (follow blue-list and vvd-photo-metadata style).

## Plan

- [ ] Stroke model (pure): smoothers (EMA, average, One Euro, string), interpolators (linear, quadratic, Catmull-Rom), prediction (velocity, acceleration, native), width, undo history, settings normalise
- [ ] Model tests
- [ ] Canvas painting, settings panel, page with SplitPane, canvas right-click menu, shortcuts
- [ ] i18n fr/en for every new string
- [ ] Global context menu in packages/commands (target-aware: link, image, selection, editable, page) rendered inside an open dialog when needed
- [ ] Site wiring (Go to, theme, language, palette) and builder app
- [ ] Tests, biome, typecheck, look in a browser (phone and desktop, light and dark)
- [ ] PR, merge when green, watch Deploy

## Decisions

- Left button, touch and pen contact draw; right button is never a draw button, it opens the menu.
- Right-click menu follows the commands ContextMenu look (nested submenus, shortcut hints, danger rows) and depends on what is under the pointer (blue-list rule). A more specific menu that calls preventDefault wins; Shift+right-click keeps the browser menu.
- Native `<dialog>` is in the top layer, so the global menu is portalled into the dialog that holds the target.

## Files touched

-

## Changelog line

-

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
