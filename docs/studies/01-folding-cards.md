# Study 01: Folding (Card Studio) and Cards

Read-only study for the Assembly Point Design System (APDS). Nothing in the source repos was changed.

Sources:
- Folding (Card Studio, vanilla TS): `C:\Users\demersa\Documents\GitHub\Folding\v6\` (`src/ui/`, `css/`, `src/i18n/`). Other `Folding-*` worktrees ignored.
- Cards (React/TSX Card Studio): `C:\Users\demersa\Documents\GitHub\Cards\src\` (`app/`, `editor/`, `ui/`, `settings/`, `views/`, `theme.css`). `.claude/worktrees/` copies ignored.

Paths below are relative to `v6\` (Folding) or `src\` (Cards) unless absolute.

---

## 1. Right-click context menu

**Where (Folding):** `src/ui/main-context-menu.ts` (`installContextMenu`), `main-context-menu-rules.ts` (`canChildOf`, `canParentOf`, `menuTitleOf`), `main-context-menu-actions.ts` (`createContextActions`), `main-context-menu-touch.ts` (long press), `ctxmenu.ts` (`openContextMenu`, `closeContextMenu`). Tests: `tests/main-context-menu-rules.test.ts`.

**How:** Opens on right-click over the 3D view and the tree, on long press (520 ms, touch), on Shift+F10 and the Menu key. Rules decide what is under the pointer and which commands apply; ids that are not local are handed back to `main.ts` via `runAction`.

**Best:** Rules are pure and unit-tested, separate from rendering. Touch and mouse share one path.

**Flaws:** Coupled to `main.ts` through a string-id `runAction` callback. Menu logic is spread across four files.

**Where (Cards):** `src/ui/ContextMenu.tsx`, menus built as pure data in `src/editor/contextMenu.ts` (`elementMenu`, `canvasMenu`, `pageMenu`, `projectMenu`, `toolbarMenu`).

**How:** Opens at the pointer, stays inside the window, closes on outside click, Escape or scroll. ArrowUp/ArrowDown move focus, submenus use `data-submenu-for`, items are `role="menuitem"`.

**Best:** Menu content is plain data that can be tested. Full keyboard model.

**Flaws:** No touch long-press found in the files read. Keydown listener sits on `window`.

---

## 2. Hierarchy view

**Where (Folding):** `src/ui/hierarchy.ts` (`mountHierarchy`), `hierarchy-panel.ts` (`createHierarchyPanel`), `hierarchy-view.ts`, `hierarchy-render.ts` (row HTML, breadcrumb above Inspector, drop position), `hierarchy-icons.ts` (eye/lock), `hierarchy-events.ts`, `hierarchy-toolbar.ts`, `hierarchy-selection.ts`, `core/hierarchy.ts` (`ancestorIds`, `DropPosition`). Layout: `css/app/08-hierarchy-dock.css`, half of the right column, hidden with H.

**How:** Rows are HTML strings with `escapeHtml`. Each row has visibility (eye) and lock toggles. Drag-and-drop computes a drop position per row. A breadcrumb sits above the Inspector.

**Best:** Eye and lock per row, breadcrumb to the selected node, explicit drop positions.

**Flaws:** String-built HTML, so every interpolation must be escaped by hand. Shares the right column with the Inspector and must be hidden to give it room.

**Cards:** No tree found in the files read; not studied in depth.

---

## 3. Inspector panel (right side)

**Where (Folding):** `src/ui/panels.ts` (`inspector`, `renderProps`, `showPropTab`, `revealProp`), `buildinspector.ts` (`installBuildInspector`), `docktabs.ts` (`DOCK_TABS = props, valid, hist, perf, log, chat`), `panelgrips.ts` (`installPanelGrips`, resizable), `layouts.ts` (`mountLayouts`). CSS: `css/app/07-inspector.css` (switches, unit-in-field, reset, colour picker), `css/app/09-right-dock-roads.css`.

**How:** Right dock with tabs. Properties are grouped; a field can be reset; units sit inside the field. Other tabs: validation, history, performance, log, chat.

**Best:** Unit shown in the field, per-field reset, validation in its own tab, resizable grips.

**Flaws:** Six tabs share one dock. `panels.ts` is a wide entry point.

**Cards:** `src/editor/Inspector.tsx` (React, icon-led sections such as BoxSelect, ClipboardList).

---

## 4. Rebindable shortcuts

**Where (Folding):** `src/ui/shortcuts.ts` (`SHORTCUT_DEFINITIONS`, `FIXED_SHORTCUTS`, `bindingFromEvent`, `findConflict`, `withBinding`, `withoutOverride`, `sanitizeOverrides`, `getShortcutOverrides`, `setShortcutOverrides`). Panel: `src/ui/shortcutspanel.ts` (capture mode). Storage: `safeLocalStorage`.

**How:** Each action has defaults and a `worksWhileTyping` flag. Clicking a key button enters capture mode; a capture-phase listener swallows the next key. A conflict frees the other binding and says so ("shortcuts.conflictFreed"). Per-key reset and "reset all". Overrides are sanitized on load.

**Best:** Conflicts resolved with a message, not blocked. Input sanitized on load. Fixed shortcuts listed apart.

**Flaws:** `shortcuts.ts` is 443 lines, over the 400-line split rule in AGENTS.md. Capture mode swallows keys globally while active.

**Cards:** `src/editor/ShortcutHelp.tsx` is a read-only cheat sheet (grouped `[action, keys]` rows in `<kbd>`). No rebinding.

---

## 5. UI scaling

**Where (Folding):** `src/ui/settings.ts` (`uiScalePercent`, `UI_SCALE_STEPS = [90, 100, 115, 130]`, applied at line ~326 as `root.style.zoom`). Row in `settingsdlg-look.ts`.

**How:** One value, applied as CSS `zoom` on the root element.

**Best:** One line of code, four discrete steps, no layout rules to maintain.

**Flaws:** Pointer and 3D picking coordinates under `zoom` must be checked (not verified here). Only four steps.

**Cards:** No UI scale setting found. Mobile uses `--tap: 44px` in `mobile.css`.

---

## 6. Theme and skin system (Habillage)

**Where (Folding):** `src/ui/settings.ts` (`SkinChoice`, `SKINS`), `css/skins.css` (706 lines), `src/ui/settingsdlg-look.ts` (`skinPicker`), `src/ui/themespage.ts` (contrast audit per skin and theme via `auditContrast`). Labels: `src/i18n/fr/ui-shell.fr.ts`.

**Skins, in order (id: French label):**
- default: Folding
- win98: Biseau rétro
- aero: Vitre bleutée
- win7: Vitre ciel
- macclassic: Rayures fines
- macos: Studio doux
- ios: Pop bonbon
- material3: Pastille pastel

**How:** `data-skin="<id>"` on `<html>` swaps the palette variables that the app already uses (`--bg`, `--p1`, `--t`, `--acc`). Shape variables (`--sk-btn-radius`, `--sk-dlg-radius`, `--sk-head-bg`, `--sk-bevel`) feed generic rules. Each skin has a light and a dark palette and follows Settings > Theme. Picker chips are miniature windows that use the real skin colours (`.skinchip[data-skin]`).

**Best:** A new skin is a palette block plus shape variables. Preview chips cannot drift from the result. A contrast audit page checks every skin in both themes. Ids are kept stable because they are saved in users' settings.

**Flaws:** `skins.css` repeats the palettes per skin and per theme (706 lines). Skin ids are a closed union in `settings.ts`, so adding a skin touches three places.

**Cards:** `src/theme.css` defines one dark palette (see Tokens) plus `[data-theme='light']` overrides in `app/documentTabs.css` and `app/monitor.css`. No skin system.

---

## 7. Settings window

**Where (Folding):** `src/ui/settingsdlg.ts` (`openSettings(host, startSection = 'appearance')`, `settingsSectionFromUrl`), `settingsdlg-tabs.ts` (arrow keys, Home, End), `settingsdlg-types.ts` (`SECTIONS`), `settingsdlg-look.ts` (Appearance, 3D, Export), `settingsdlg-controls.ts` (`row`, `segmented`, `toggle`), `settingsdlg-system.ts` (`laserHtml`, `debugHtml`, `dataHtml`, `aboutHtml`), `settingsdlg-wire-system.ts` (`askFirst`), `settingsdlg-wire.ts`.

**Sections (9):** Apparence, Vue 3D, Laser, Exportation, Raccourcis, Débogage, Données, Expérimental, À propos.

**How:** Section is part of the URL (`settingsSectionFromUrl`), so a link opens the right tab. Controls use `data-set` and generic wiring. Destructive actions show an inline confirm in place of the button.

**Best:** Deep-linkable sections, tab-list keyboard model, inline confirm instead of a modal.

**Flaws:** Nine sections on one dialog. "Clear everything" calls `indexedDB.deleteDatabase` and reloads without waiting for the deletion result (`settingsdlg-wire-system.ts` ~line 76). This looks like a race; not tested.

**Cards:** `src/settings/SettingsPage.tsx`: sections Theme, Language, Pages, Continuous integration, About, Library data. Preferences in `src/settings/preferences.ts` (`readSettings`, `writeSettings`, injectable storage).

---

## 8. Undo and redo

**Where (Folding):** `src/ui/store-core.ts` (`StoreCore`, `undoS`, `redoS`, `undoLabel`, `redoLabel`, `canUndo`), `historypanel.ts` (`mountHistory`), `history-labels.ts`. Buttons in `main-statusbar.ts` (`#b-undo`, `#b-redo`, titles from `undoRedoTitle`).

**How:** Each undo step has a label. The button tooltip shows the next action ("Undo: Move"). Any real edit, undo, redo or load clears the saved-state marker.

**Best:** Named undo steps shown on hover. History is a visible panel in the dock.

**Flaws:** Not verified whether history survives reload.

**Cards:** `TopBar.tsx` has an undo button, disabled while the project is locked. Navigation in `app/historyNav.ts`; `app/designHistory.ts`; a `history` route.

---

## 9. Save (local, cloud, Google Drive)

**Where (Folding):** `src/ui/savepanel.ts`, `savepanel-actions.ts`, `savepanel-rows.ts`, `savestatus.ts` (`saveStateLabel`, `BrowserSaveState`, `TargetStatus`), `cloudsync.ts` (`startCloudSync`), `cloudsync-local.ts` (`createLocalFileTarget`), `cloudsync-drive.ts` (`createDriveTarget`), `localfilesave.ts` (File System Access API: `pickSaveFile`, `rememberHandle`, `restoreHandle`, `hasWriteAccess`), `drivesave.ts` (Google Identity Services, scope `drive.file`, `signIn`, `uploadProject`, `listProjects`), `store-autosave.ts`.

**How:** Each target (off, saving, saved, error, needs-access) has its own status. The Drive option is hidden when no client id is configured. The local file handle is remembered across visits.

**Best:** Per-target status model is clear and reusable. `drive.file` scope limits access to files the app creates.

**Flaws:** File System Access is Chromium-only in practice. GIS script loads from `accounts.google.com`.

**Cards:** `platform/browserGoogleAuth.ts`: authorization-code flow with PKCE in a popup. Token kept for the browser tab only. Save to computer in `TopBar.tsx` ("Save to this computer", draft status). Electron OAuth in `electron/oauth.ts`.

---

## 10. Export all, delete all (data)

**Where (Folding):** `src/ui/settingsdlg-system.ts` (`dataHtml`: export settings, import settings, laser folder), `settingsdlg-wire-system.ts` (`askFirst` for "reset settings" and "clear everything").

**How:** Settings export/import as a file. Reset and clear each ask for an inline confirm.

**Best:** Confirm-first pattern without a modal. Clear removes only `folding.` keys.

**Flaws:** See section 7 on the unawaited `deleteDatabase`.

**Cards:** `SettingsPage.tsx` "Library data": Export all projects, Import all projects with explanatory `title`. `app/BackupPanel.tsx` warns before a restore replaces a copy: "Download it before another restore replaces this copy."

---

## 11. Debug log panel

**Where (Folding):** `src/ui/logger.ts` (`logger`, `parseDebugSpec`, `setDebugSpec`, `LEVEL_ICONS`), `logpanel.ts` (`mountLogConsole`, `installLogPanel`), `perfpanel.ts` with `perfpanel-graph.ts`, `perfpanel-log.ts`, `perfpanel-state.ts`. Settings: Débogage (off or all). Dock tabs `log` and `perf`.

**How:** Area-based debug filter parsed from a spec string. Log and performance tabs live in the dock.

**Best:** Area filter, levels with icons, log and performance in the same dock.

**Flaws:** None verified beyond the dock tab count.

**Cards:** `app/studioLog.ts`, `app/diagnostics.ts`, `app/devMonitor.ts`, `app/monitor.css`, route `logs`. `app/consoleBanner.ts` prints an ASCII banner to the browser console with the build number.

---

## 12. Units toggle (mm / in)

**Where (Folding):** `src/ui/settings.ts` (`units: 'mm' | 'in'`, comment: "Models stay in millimetres"), `settingsdlg-look.ts` (segmented control), `dimensionedit.ts`, `main-statusbar.ts`.

**Best:** Stored in mm, converted only for display and input. Clean rule.

**Flaws:** Not verified that every export dialog converts.

**Cards:** Units appear in `editor/Inspector.tsx` and `design/`; no toggle found in the files read.

---

## 13. Light and dark

**Folding:** `theme: 'auto' | 'dark' | 'light'` in `settings.ts`. `auto` follows `prefers-color-scheme`. Every skin has both palettes.

**Cards:** `theme: 'dark' | 'light'` in `settings/preferences.ts`. Light overrides with `[data-theme='light']`.

**Best:** Folding's skin chips preview each skin in the current theme.

---

## 14. Internationalisation

**Folding:** `src/i18n/index.ts` (`t(key, values)`, `plural`, `loadLanguageDictionary` lazy-loads, `setActiveLanguage`), `en.ts` (typed `TranslationKey`), `fr.ts`, `fr/*.ts` split dictionaries, `languages.ts`, `page-language.ts`, `autotranslate.ts`, `docs/FRENCH-REVIEW.md`. French is the default. Dotted keys (`settings.row.skin`).

**Best:** Typed keys, lazy dictionaries, a French review document.

**Flaws:** Many dictionary files (`param-text-*.fr.ts`, `phrases-*.fr.ts`) make the set hard to audit.

**Cards:** `src/i18n/translate.ts` (`useT`), `src/i18n/fr.ts` (`frDictionary`). Keys are the English text; a missing French entry falls back to English.

**Best:** Key-as-English means no key drift.

---

## 15. Mobile handling

**Folding:** `src/ui/phone.ts` (`PHONE_QUERY = (max-width: 820px), (max-height: 480px)`, `watchPhoneLayout`), `main-mobile.ts` (`installMobileLayout`), `phonehome.ts` (`#/home`: search, projects in progress, templates, bottom nav), `phone-keyboard.ts`, `phonetools.ts`. CSS: `css/phone.css`, `css/phone-ui.css`, `css/app/17-phone-compact.css`, `css/mobile.css`.

**Best:** Phone home screen with search and bottom navigation. Landscape phones are included in the query.

**Flaws:** Several CSS files for one concern.

**Cards:** `src/mobile.css`: safe-area `env()` insets, `--tap: 44px`, phone layout up to 900 px, a bottom tab bar, floating assistant button.

---

## 16. Toolbar and panel layout

**Folding:** `main-header.ts`, `main-viewbar.ts`, `main-statusbar.ts` (version chip opens About), `shapetools-rail.ts` (left tool rail), `docktabs.ts`, `panelgrips.ts`, `layouts.ts` with `layouts-menu.ts` and `layouts-storage.ts` (saved layouts). CSS: `css/app/01-base-theme-header.css`.

**Best:** Saved named layouts. Tool rail separate from the dock.

**Cards:** `app/TopBar.tsx` is one header row (brand, undo/redo, save and draft status, booklet tabs, navigation). `app/StatusBar.tsx` ranks blockers first, then warnings. `ui/PanelSplitter.tsx`.

---

## 17. Splash and update banners

**Folding:** `recoverybanner.ts` (`showRecoveryBanner`: fixed top bar when a saved project cannot be read, built with DOM calls, never innerHTML), `whatsnewdlg.ts` (`showWhatsNew`: lists unseen changelog entries, remembers the newest stamp), `stalebuild.ts` (`isStaleChunkError`, `reloadForStaleBuild`), `main-toast.ts`.

**Best:** Recovery bar builds DOM, not HTML. "Seen" stamp stops the update dialog from repeating.

**Flaws:** What's new is a modal on open.

**Cards:** No splash found. `StartupError.tsx`, `ui/Toast.tsx`, `app/BuildBadge.tsx`.

---

## Cards-only pages

- Roadmap: `views/RoadmapPage.tsx`, data in `roadmap/roadmapData.ts`. Statuses: done, in_progress, partial, planned, blocked, with evidence nodes per item. No voting found.
- Status: `views/StatusPage.tsx`. No third-party service status logic was read.
- 404: Folding has `ui/notfound.ts` and `ui/notfoundpage.ts` (suggestions from the path, using `fuzzy.ts` `fuzzyScore` and `sitemap-data.ts`). Cards: not found.
- Security page: not found in either repo.
- Google sign-in: Folding `drivesave.ts` (GIS, Drive only). Cards `platform/browserGoogleAuth.ts` (PKCE popup) and `worker/gate.ts`.

---

## Design tokens actually used

**Folding (default dark, `css/app/01-base-theme-header.css`):**
- Surfaces: `--bg #0d1117`, `--p1 #161b22`, `--p2 #1c2129`, `--p3 #21262d`, `--hover #262c36`, `--b #30363d`
- Text: `--t #e6edf3`, `--t2 #9da7b3`, `--t3 #8b949e`
- Accent: `--acc #2f81f7`, `--acc2 #1f6feb`, `--focus #4da3ff`, `--sel-bg #1f3b66`, `--sel-ico #9ec5ff`
- Status: `--good #2ea043`, `--good-text #3fb950`, `--warn #d29922`, `--bad #f85149`
- Laser: `--laser #1f6feb`, `--laser-edge #1158c7`
- Other: `--point-on #ffb020`, `--tab-on #f78166`, `--shadow-strong #000c`, `--shadow-soft #0006`
- Fonts: `--font: -apple-system, 'Segoe UI', Roboto, Helvetica, Arial`; `--mono: ui-monospace, SFMono-Regular, Consolas`
- Radii (count of uses in `css/app/`): 6px (61), 8px (21), 10px (15), 4px (12), 5px (9), 999px (4), 50% (24). Skin shape: `--sk-btn-radius 6px`, `--sk-dlg-radius 10px` (default); 0 for win98.
- Spacing: no spacing scale token found; not extracted.

**Cards (`src/theme.css`):**
- Surfaces: `--bg #141416`, `--sidebar #1b1b1e`, `--surface #222226`, `--surface-raised #2b2b30`, `--hover #303036`, `--line #36363d`
- Text: `--text #f4f4f5`, `--muted #a1a1aa`
- Accent: `--accent #818cf8`, `--accent-solid #4f46e5`
- Status: `--gold #f5bd58`, `--success #4ade80`, `--danger #f87171`
- Radius: `--radius 5px`; `--p-radius 8px`; focus ring `0 0 0 2px var(--bg), 0 0 0 4px var(--p-accent)`
- Fonts: `'Segoe UI', system-ui, sans-serif`; brand `'Stardos Stencil'`; mono `ui-monospace, Cascadia Code, Consolas`
- Radii in use: 4px (43), 6px (36), 999px (17), 8px (16), 3px (15), `var(--radius)` (12)
- Inconsistency: `--p-accent: var(--accent-solid, #3f6544)` falls back to a green, while the palette accent is indigo.

**Clash to decide in APDS:** Folding accent is blue (#2f81f7), Cards accent is indigo (#4f46e5). Radii differ (6px vs 4/5/8px).

---

## Best elements to extract into APDS (ranked)

1. **Skin model with contrast audit** (Folding `settings.ts` SKINS, `skins.css` pattern, `themespage.ts` `auditContrast`). Palette variables plus shape variables, with a chip preview that uses real colours.
2. **Context-menu rules as pure data and tests** (Folding `main-context-menu-rules.ts`; Cards `editor/contextMenu.ts` menu builders and `ui/ContextMenu.tsx` keyboard model).
3. **Per-target save status** (Folding `savestatus.ts`: off, saving, saved, error, needs-access).
4. **Settings sections as URL state with tab keyboard model** (Folding `settingsdlg-tabs.ts`, `settingsSectionFromUrl`).
5. **Inline confirm instead of modal** for destructive actions (Folding `settingsdlg-wire-system.ts` `askFirst`).
6. **Shortcut conflict handling** that frees the other binding and says so (Folding `shortcuts.ts`, `shortcutspanel.ts`).
7. **Named undo steps in tooltips** (Folding `store-core.ts` `undoLabel`).
8. **Recovery banner built from DOM, not HTML** (Folding `recoverybanner.ts`).
9. **Backup warning before replace** (Cards `app/BackupPanel.tsx`).
10. **Roadmap data model with status and evidence** (Cards `roadmap/roadmapData.ts`), useful for the APDS roadmap page.
11. **Typed i18n keys with lazy dictionaries** (Folding `i18n/index.ts`).
12. **Mm storage with display-only units** (Folding `settings.ts` units rule).

---

## Variants worth offering

- **Context menu:** (a) floating list at pointer (Cards); (b) full-width bottom sheet on touch; (c) inline toolbar row for the selection.
- **Hierarchy:** (a) indented tree with eye and lock (Folding); (b) breadcrumb-only; (c) flat list with filter.
- **Inspector:** (a) right dock with tabs (Folding); (b) collapsible accordion sections; (c) bottom sheet on phone.
- **Shortcuts:** (a) rebindable capture (Folding); (b) read-only cheat sheet (Cards); (c) command palette with hints.
- **UI scale:** (a) four discrete steps (Folding); (b) continuous slider; (c) none, rely on OS zoom.
- **Skins:** (a) Folding (dark-blue, flat); (b) Biseau rétro (raised bevels, square corners); (c) Vitre bleutée (glass, navy title bar); (d) Vitre ciel (light glass, large radius); (e) Rayures fines (light grey, hairlines, striped title); (f) Studio doux (quiet, generous corners); (g) Pop bonbon (grouped grey, huge radius, tinted buttons); (h) Pastille pastel (tonal, pill buttons).
- **Settings:** (a) nine-section tabs (Folding); (b) two-column sidebar (Cards uses a page); (c) single scrolling page with anchors.
- **Save status:** (a) per-target rows (Folding); (b) one badge in the top bar (Cards); (c) toast on each save.
- **Banners:** (a) fixed top bar for recovery (Folding); (b) dismissible inline note (Cards `DismissibleInlineNote`); (c) "What's new" modal (Folding) versus a changelog page.
- **Mobile:** (a) phone home with bottom nav (Folding); (b) bottom tab bar with floating assistant (Cards); (c) single-column stacked panels.

---

Not verified: runtime behaviour of any item above. Claims of race or flaw are from reading the code only.
