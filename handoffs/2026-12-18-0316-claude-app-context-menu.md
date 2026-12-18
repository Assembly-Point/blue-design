# App-wide context menu module, in Card Studio's style

## Asked

Alex: "I asked for a right click context menu, is that implemented?" Then: "follow Card Studio's style and implement that as a module in the app".
Reading chosen: the menus exist per component, but nothing answers a right-click on plain parts of the app. Build one module (`AppContextMenu` in packages/commands) like Card Studio's `AppContextMenu`: titled sections, icons, shortcut hints, `data-ctx` marks for objects, browser-style commands elsewhere. Mounted in the site and the builder.

## Plan

- [x] Read Card Studio (Assembly-Point/Cards: src/ui/ContextMenu.tsx, contextMenu.css, AppContextMenu.tsx)
- [x] `heading` on MenuItem, drawn by MenuList (Card Studio's section titles)
- [x] appMenu.ts: pure builder for field, link, image and page menus (fr/en)
- [x] AppContextMenu.tsx: window listener, data-ctx marks, opt-outs
- [x] Tests, fr/en strings, mount in apps/site and apps/builder
- [x] Look at it in a browser (desktop and phone width, light and dark)

## Decisions

- A menu opened by a component (builder canvas, node graph, Kanban) wins: the module skips events already default-prevented.
- Opt-outs Card Studio lacks: Shift + right-click and `data-native-menu` keep the browser menu (its study listed "catches everything" as a flaw).
- No app-wide long-press on touch (it fights text selection); phones keep the sheet and three-dot menus.

## Files touched

- packages/commands/src (AppContextMenu.tsx, appMenu.ts, domActions.ts, MenuList.tsx, ContextMenu.tsx, logic.ts, i18n.ts, index.ts, tests)
- apps/site/src/main.tsx, apps/builder/src/main.tsx, apps/builder/package.json, package-lock.json, CHANGELOG.md
- Also fixed in FloatingMenu: focus never entered the menu in a real browser (visibility:hidden while measuring), so Escape and arrows did nothing until the pointer entered; and the first row is now the first enabled one.

## Changelog line

Right-clicking anywhere in the app now opens a menu with the usual commands (copy, paste, open link, save image, print), grouped under small titles like in Card Studio.
  fr: Un clic droit n’importe où dans l’application ouvre maintenant un menu avec les commandes habituelles (copier, coller, ouvrir le lien, enregistrer l’image, imprimer), regroupées sous de petits titres comme dans Card Studio.

## Retro

Duration: ~25 min; Verified how: vitest (1322 pass, 6 new), tsc, biome, scripts/check.mjs, headless Chromium on the built site and builder (page, link, Shift opt-out, Escape, builder canvas menu wins) in light and dark at 1280 and phone 390 (menu opened; phone layout of the floating menu not judged by eye); Wasted time on: none; Faster next time: run a real-browser focus check for any menu change, jsdom missed that visibility:hidden blocked focus; Perfect? no; Follow-up: French wording needs a native check; field Edit commands (cut, paste) are covered by unit tests of the menu rows only, not clicked in a browser.
