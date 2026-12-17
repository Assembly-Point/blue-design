# W01: Folding (Card Studio) menus, hierarchy, inspector, layout

Source: `C:\Users\demersa\Documents\GitHub\Folding` (app code in `v6/src`, CSS in `v6/css/app`, rules in `docs/DESIGN.md`). Read-only study. Excerpts only; line counts from `wc -l`.

## 1. Inventory

| Feature | File | Key names |
|---|---|---|
| Context menu (floating) | `v6/src/ui/ctxmenu.ts` (101 lines) | `openContextMenu(x, y, ids, title, run, disabled, extra)`, `closeContextMenu(restoreFocus)`, `isContextMenuOpen()`; markup `.ctx`, `.ctx-t`, `hr`, `button[role=menuitem][data-c]` |
| Context menu wiring | `v6/src/ui/main-context-menu.ts` (123) | `installContextMenu(host)`, `showContext(x, y, target)`, `targetFrom()`; global `contextmenu` listener; field menu via `fieldMenuFor` |
| Menu rules | `v6/src/ui/main-context-menu-rules.ts` | `canChildOf`, `canParentOf`, `menuTitleOf` |
| Menu local actions | `v6/src/ui/main-context-menu-actions.ts` (54) | `createContextActions({store, toast, animateTo, setMv})` |
| Long press (touch) | `v6/src/ui/main-context-menu-touch.ts` (59) | `LONG_PRESS_MS = 520`, `LONG_PRESS_SLOP_PX = 8`, `VIBRATE_MS = 12`, area `#pane-3d,#tree` |
| Command set per target | `v6/src/ui/commands.ts` | `commandsFor(target, canParent, canChild): string[]`, `COMMANDS`, `CommandDef` (labelKey, icon, kbd) |
| Hierarchy tree state | `v6/src/ui/hierarchy-view.ts` (172) | `HierarchyViewState` (filter, selectedId, renamingId, rows, dragId, viewHiddenIds, inheritedHiddenIds), `createViewState()` |
| Hierarchy panel object | `v6/src/ui/hierarchy-panel.ts` (64) | `createHierarchyPanel({shell, view, selectNode, deleteNode, duplicateNode, startRename, copyNode, pasteClipboard})`; `toggle()` flips `.nohier` |
| Tree toolbar | `v6/src/ui/hierarchy-toolbar.ts` (51) | `bindTreeToolbar({filterInput, toggleButton, list, roots, expanded, saveExpanded, setFilter, draw})`; single expand/collapse-all button using `data-state` |
| Row markup | `v6/src/ui/hierarchy-render.ts` (125) | `rowHtml(row, index, RowRenderState)`, `breadcrumbHtml`, `syncHoverMarkIn`; row classes `.row.hrow`, `.on`, `.off`, `.locked`; buttons `.hbtn.lock`, `.hbtn.eye`; chevron `.chev` |
| Row icons | `v6/src/ui/hierarchy-icons.ts` (85) | `icon(kind, side)`, `EYE_ON/EYE_OFF`, `LOCK_ON/LOCK_OFF`, `escapeHtml` |
| Row edits | `v6/src/ui/hierarchy-edits.ts` (220) | `hasViewEye(node)`, `collectHiddenParts` |
| Hierarchy data | `v6/src/core/hierarchy.ts`, `hierarchy-tree.ts`, `hierarchy-rows.ts`, `hierarchy-tree-nodes.ts` | `buildHierarchy`, `visibleRows`, `breadcrumb`, `expandableIds`, `findNode`, `ancestorIds` |
| Hierarchy wiring | `v6/src/ui/hierarchy-wiring.ts`, `hierarchy-events.ts`, `hierarchy-selection.ts`, `hierarchy.ts` | selection and events (not read in depth) |
| Inspector (build parts) | `v6/src/ui/buildinspector.ts` (120), `buildinspector-markup.ts`, `buildinspector-actions.ts` | `installBuildInspector(store, pane)`; floating panel `.build-inspector` in top-right of 3D pane; `NumberField`; `runPartAction` |
| Inspector (generator params) | `v6/src/ui/panels.ts` (421) | `showPropTab`, `numField`, `toggleField`, `details.grp` accordion groups, `enhanceFields` |
| Dock tabs | `v6/src/ui/docktabs.ts` (219) | `DOCK_TABS = props, valid, hist, perf, log, chat`; `currentDockTab()`, `onDockTabChange()`; `COLLAPSE_ORDER` folds least-used tabs when the row is narrow |
| Dock side panels | `v6/src/ui/main-dock.ts` (139) | History tab, save targets (file, Google Drive), save status |
| Status bar (footer) | `v6/src/ui/main-statusbar.ts` (205) | `renderStatic()`; chips for validation, size, selection, save, build, update, fold angle |
| Layout model | `v6/src/ui/layout-model.ts`, `layouts.ts` (142), `layouts-splitters.ts`, `layouts-menu.ts`, `layout.ts` (372) | `LayoutState`, CSS-variable sizing, splitters, Unity-style layouts; resize only at min-width 821 px |
| Shell markup | `v6/src/ui/layout.ts` | `I` icon map, `closeButtonHtml` |
| Shape tools rail | `v6/src/ui/shapetools-rail.ts`, `shapegizmo-toolbar.ts` | floating toolbar near a selected shape |
| Phone layout | `v6/src/ui/phone.ts`, `main-mobile.ts`, `css/mobile.css` | one view at a time, bottom nav |
| Icons | `v6/src/icons/vvd.ts`, `v6/src/ui/icons.ts` (377) | `vvd(name, {size})`, `iconSvg(name)`; plump rounded set |
| Stylesheets | `v6/css/app/01-base-theme-header.css`, `02-panel-controls.css`, `05-redesign-footer-tree.css`, `08-hierarchy-dock.css`, `09-right-dock-roads.css`, `10-resize-icons-dropdowns.css`, `css/skins.css` | `.ctx` menu rules in 05 (lines 152, 174, 183, 207, 309) and 10 (564-570) |

## 2. How the best ones work

**Context menu (`ctxmenu.ts`)**
- Builds a `div.ctx[role=menu]` from registry ids; `''` becomes `<hr>`. Each item is a `button` with an icon, label and right-aligned `<kbd>` shortcut (shortcut comes from the registry, so remaps show).
- Clamped to the viewport after measuring `offsetWidth` at origin, which avoids the scale-animation undersize bug (commented in code).
- Keyboard: arrows wrap, Home/End, Enter, Esc returns focus to the opener. Outside `pointerdown` closes it.

**Context routing (`main-context-menu.ts`)**
- One global `contextmenu` handler, default prevented. Priority: form control gets its field menu; a tree row or 3D face gets a target menu; anywhere else acts on the current selection.
- `showContext` selects the target first, so commands act on what was right-clicked.

**Hierarchy toolbar (`hierarchy-toolbar.ts`)**
- One toggle button that reads the tree state (`allOpen`) and flips between expand-all and collapse-all. Root rows stay open so the panel never empties. A `MutationObserver` keeps the label in step with manual row toggles.

**Hierarchy rows (`hierarchy-render.ts`)**
- Each row carries lock and eye buttons. Hidden-by-ancestor rows are dimmed but their own eye stays usable. Depth indent is `6 + depth * 14` px.
- Breadcrumb above the Inspector shows the selection path.

**Inspector (`buildinspector.ts`)**
- Exact numbers plus actions, with the 3D drag as the fast path. Edits go through `store.edit(label, fn, key)` so one `key` groups one undo step. Problems surface via `warnBuild()` and the panel re-renders without changing the model.
- The panel stops `pointerdown` propagation so it never starts an orbit behind it.

**Dock tabs (`docktabs.ts`)**
- One `showTab` function drives tab buttons, View menu, phone nav and Space key. Panels that cost CPU (Performance sampler) subscribe with `onDockTabChange` and pause when hidden.

## 3. Flaws and what to avoid

- **Global context menu catches everything.** The `contextmenu` listener is on `window` and always calls `preventDefault()`, so the native menu never shows, including in text inputs unless `fieldMenuFor` supplies a menu for them.
- **Menu behaviour is spread out.** Logic is split over `main-context-menu.ts`, `-rules.ts`, `-actions.ts`, `-touch.ts`, plus `commands.ts`. Harder to see where a command is decided.
- **Naming drift.** `hierarchy.ts`, `hierarchy-view.ts`, `hierarchy-panel.ts` and `hierarchy-wiring.ts` overlap; the state object is shared by mutation (`HierarchyViewState` is mutated directly by "every module"). Avoid this in React: keep state in one store.
- **Dock name clash.** `docktabs.ts` uses `dock` for the right side and `main-dock.ts` is about save targets and History. Naming is confusing.
- **Hard-coded timings.** `LONG_PRESS_MS = 520` and `VIBRATE_MS = 12` are constants with no setting.
- **Two inspector systems.** `buildinspector.ts` (floating `.build-inspector` over the 3D pane, Blank canvas only) and `panels.ts` (generator parameters in the dock Inspector tab) both exist. The Inspector name covers two different UIs.
- **Icons chosen per kind.** `icon(kind, side)` maps by node kind; the DESIGN.md rule "icons chosen by hand per action" is not fully applied to rows.

## 4. Design tokens seen

From `v6/css/app/01-base-theme-header.css` (dark theme):
- Colour: `--bg #0d1117`, `--p1 #161b22` (menu and panel), `--p2 #1c2129`, `--p3 #21262d`, `--b #30363d` (border), `--hover #262c36`, `--sel-bg #1f3b66`, `--sel-ico #9ec5ff`.
- Text: `--t #e6edf3`, `--t2 #9da7b3`, `--t3 #8b949e`.
- Accent: `--acc #2f81f7`, `--acc2 #1f6feb`, `--focus #4da3ff`, `--tab-on #f78166`, `--point-on #ffb020`.
- Status: `--good #2ea043`, `--warn #d29922`, `--bad #f85149`; soft fills `--good-soft #12261a`, `--bad-soft #2d1417`.
- Font: `-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif`; mono `ui-monospace, SFMono-Regular, Consolas, monospace`.
- Shadows: `--shadow-strong #000c`, `--shadow-soft #0006`.

From `docs/DESIGN.md`:
- Spacing 4, 8, 12, 16, 24 px. Radius 6 (inputs), 10 (cards), 16 (sheets), pill for chips.
- Type 11 caption, 12 secondary, 13 body, 15 section, 22 numeric.
- Motion 150 ms state, 320 ms camera.
- z-index: viewport 0, panels 10, sheets 40, header 50, dropdowns 60, modal 100, context menu 200, toast 300.
- Menu row: 18 px icon column, left label, right shortcut. `.ctx` min 220 px, max 280 px.

## 5. Port to React notes

- `<ContextMenu>`: props `x`, `y`, `items: (MenuItem | 'separator')[]`, `title?`, `onSelect(id)`, `onClose()`, `isDisabled?(id)`. Portal to body; clamp to viewport after measure; roving tabindex; Esc restores focus to opener (`useRef`).
- `useContextMenu()` hook: returns `open(event, target)`; a single root `onContextMenu` on the app shell chooses the target (form field, tree row, viewport face, or selection).
- `<HierarchyTree>`: props `nodes`, `selectedId`, `expandedIds: Set<string>`, `filter`, `onSelect`, `onToggle`, `onToggleAll`, `onRename`, `onDrop`. State from Zustand (`selectedId`, `expandedIds`, `filter`, `renamingId`, `viewHiddenIds`); server data via TanStack Query where applicable.
- `<TreeToolbar>`: filter input plus expand/collapse-all button; derive label from `expandableIds(nodes).every(expanded.has)`.
- `<TreeRow>`: props `row`, `selected`, `hidden`, `inheritedHidden`, `locked`, `renaming`; eye and lock as buttons with `aria-pressed`.
- `<Inspector>`: props `part`, `onChange(patch)`, `onAction(id)`; numeric fields with `warn` from validation; one undo group per `key`.
- `<DockTabs>`: props `tabs`, `value`, `onChange`; collapse order for narrow widths; `useDockTab()` hook for Performance pause.
- `<StatusBar>`: chips from a `useStatus()` selector; no layout shift (fixed widths).
- Shortcut hints: a `useShortcut(id)` hook reading user overrides.

## 6. Variants worth offering

1. **Command palette menu** (`Cmd+K` style search over the same command ids), in place of nested right-click menus.
2. **Inline row actions** (hover-revealed lock and eye, plus a kebab menu), instead of a separate menu for common row actions.
3. **Bottom sheet menu** on touch (replacing the floating `.ctx` below 820 px), keeping the card visible.
4. **Docked inspector** on the right with grouped `details` accordions (current generator style), vs. a floating build inspector over the viewport.
5. **Collapsible rail toolbar** that folds overflow into a "More" menu at narrow widths (matches DESIGN.md rule 9).
