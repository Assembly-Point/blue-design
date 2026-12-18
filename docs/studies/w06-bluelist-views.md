# W06: Blue List views study (calendar, gantt, kanban, mindmap, notes, tables, entities, documents)

Read-only study of `C:\Users\demersa\Documents\GitHub\blue-list`. Only files read by excerpt (head comments, grep of handlers, token blocks). Items marked "not verified" were not opened.

## 1. Inventory

| Feature | Files | Key names |
|---|---|---|
| Calendar (Agenda-like) | `calendar.html`, `components/calendar/calendar-ui.js`, `calendar-grid.js`, `calendar-drag.js`, `calendar-popup.js`, `calendar-pending.js`, `calendar-relative.js`, `calendar-ui.css` | `CalendarUI.mount(el,t)`, `CalendarGrid.month/time(ctx)`, `CalendarDrag.attach(root,ctx)`, modes Mois/Semaine/Jour in URL `?mode=&date=` |
| Gantt | `gantt.html`, `components/gantt/gantt-ui*.js` (chart, bar, row, project, subtask), `gantt-filters.js`, `gantt-model-*.js`, `gantt-ui.css` | `GanttUI.mountGantt`, `GanttFilters` (multi-level sort stack "Statut > Priorité > Nom"), bar splitter, `--gantt-day-w: 24px` |
| Kanban | `kanban.html`, `components/kanban/kanban-ui.js`, `kanban-ui-move.js`, `kanban-ui-smart.js`, `kanban-model.js`, `kanban-ui.css` | `KanbanModel.buildLanes`, "Par priorité" lanes, "Projets" nesting, "En retard"/"Bloquées" filters, arrow-key card move, `--kb-*` tokens |
| Mindmap | `mindmap.html`, `components/mindmap/mindmap-ui*.js`, `mindmap-model-hull.js`, `mindmap-model-level.js`, `mindmap-goals-trello.js`, `mindmap-ui.css` | SVG graph, `MindmapModel` layout, relation kinds "Dépend de", "Est fait par", "Est fait à", "Contribue à", `--mm-person/--mm-place/--mm-depends` |
| Table (board grid) | `components/table/table-ui.js`, `table-ui-multi.js`, `table-ui-section.js`, `table-ui-statut.js` (1372 lines), `table-menu.js`, `table-model.js`, `table-ui.css` | `TableUiParts`, `sortRows`/`sortRowsMulti` (table-model), range selection (Shift/Ctrl), pill status menu |
| Document tables | `components/docs/docs-table-ui.js`, `docs-table-sheet.js`, `docs-table-model.js`, `docs-table-actions.js`, `docs-table.css` | `DocsTableModel` (rows, widths, cf rules, formulas), `DocsTableSheet.open({model,...})`, `DocsTableUI.create(api)`, `--dct-*` tokens |
| Entities | `components/docs/docs-entities.js`, `components/entities/entities-*.js` (composer, interview, library, level-ui), `entities-composer-ui.css` | `catalogOf`, `phrasesOf`, `linksIn`, `parseAiLinks`; faint marks on known names; AI pass in background |
| Documents / folders | `components/docs/docs-ui-folder.js`, `docs-model-html-folders.js`, `docs-history.js`, `docs-daily.js`, `docs-live.js`, `docs-rich.js` | folder tree with `aria-expanded`, `SearchScope.bind`, `DM.searchDocIcons`, live preview (`SYNTAX` map), "Aujourd'hui" generated page |
| Notes | `notes.html`, `docs/notes.md` | Not verified beyond the page title and handoffs; no dedicated `components/notes` folder was found |
| Shared themes | `components/shared/tokens.css`, `themes.css`, `themes-skins.css` | `--tp-*` variables, `data-theme` and `data-color-mode` |

## 2. How the best ones work

- **Table sort and rename (`table-ui.js`, `table-model.js`)**: sortable headers with hover arrows; a click sorts, a second click reverses. Multi-key sort exists in `sortRowsMulti`. Objet cells rename in place (F2/Enter), and right-click opens a context menu that depends on what is under the pointer. Good because the grid stays a grid.
- **Calendar drag (`calendar-drag.js`)**: `HOLD_MS = 350` and `SLOP = 4` separate a touch scroll from a drag. `EDGE = 40` auto-scrolls near the edges. Pointer events are captured on `window`, and Escape cancels. Good for touch and mouse alike.
- **Calendar optimism (`calendar-pending.js`)**: a write shows at once as a patch over the server data, so slow connections feel immediate. Mode and date live in the URL.
- **Mindmap focus (`mindmap-ui.js` header)**: a click on a node keeps it in place and gathers its neighbours by direction (goals above, dependencies right, places lower right, work below, people lower left). Relations are drawn by dragging from a pin. Pan with the background, zoom with the wheel.
- **Document table sheet (`docs-table-sheet.js`)**: column letters, row numbers, formula bar, drag selection, keyboard navigation, Sheets and Excel paste, and its own undo. Shares `rulesPanel()` (conditional formatting) with the inline bar.
- **Entities linking (`docs-entities.js`)**: links appear without a prompt. Rules run first, then the model fills gaps in the background. Accent-folded matching (`normalize('NFD')`), words stay as typed, hover identifies the entity.

## 3. Flaws and what to avoid

- **Size**: `table-ui-statut.js` (1372), `kanban-ui-smart.js` (1370), `gantt-ui-chart.js` (1255), `mindmap-ui-node.js` (1249), `mindmap-ui-edge.js` (1234) all exceed the project's 400-line rule. Several of them are "parts" files sharing a per-call state object `M` through global namespaces (`TableUiParts`, `KanbanUiParts`, `MindmapUiParts`). Avoid that pattern in Blue Design: use real module imports and props.
- **Document-level listeners**: many views add `document` `keydown` or `pointermove` listeners with capture (`calendar-ui.js:495`, `calendar-popup.js:226`, `gantt-filters.js:375`, `kanban-ui-move.js:466`, `table-menu.js:390`). They can conflict. Scope them to the view root.
- **Hard-coded fallbacks**: many CSS vars fall back to literal colors (`var(--tp-border, #dadce0)` in calendar; `#626f86` repeated in kanban and table). Duplicated palette values, drifting across files.
- **Separate token namespaces** per view (`--cal-*`, `--dct-*`, `--gantt-*`, `--kb-*`, `--mm-*`) on top of `--tp-*`. Pick one set in Blue Design.
- **Search is inconsistent**: docs folder uses a `SearchScope` binding; the table and kanban do not show a search input in the files read. Not verified for every view.

## 4. Design tokens seen

- **Font**: `--tp-font: 'Lexend', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (`tokens.css:4`).
- **Light base** (`tokens.css`): `--tp-r-ctl: 8px`, `--tp-r-panel: 12px`; dark mode same radii.
- **Text and surfaces** (classique, light): `--tp-text`, `--tp-text-muted`, `--tp-border`, `--tp-border-strong`, `--tp-primary` (`#0c66e4` fallback in docs-table), `--tp-surface-hover`, `--tp-surface-active`, `--tp-success`, `--tp-danger-text`, `--tp-input-bg`, `--tp-shadow: none`.
- **Skins** (`themes.css` / `themes-skins.css`, `data-theme`): `cristal` (ctl 10px, panel 16px), `fluide` (4/8), `tonal` (14/24), `sauge` (10/14), `retro` (Win-like `#c0c0c0`, primary `#000080`, radii 0), `vitre`, `ciel`. Each has light and dark blocks.
- **Spacing and scale**: `--gantt-day-w: 24px`, `LANE_PX = 22` (calendar), table radii 3px, 4px, 5px, pills 999px.
- **Gantt row tint**: `color-mix(in srgb, var(--tp-text) 3.5%, var(--tp-surface))`, so tints follow the theme.

## 5. Port to React notes

- **`<TableGrid>`**: props `rows`, `columns`, `sorts: {key,dir}[]`, `selection`, `onSort`, `onRename(id,value)`, `onOpenCard(id)`. State: sort stack, multi-selection, rename-in-place, column order and visibility. Logic from `table-model` (`sortRowsMulti`) ports as pure functions.
- **`<SortHeader>`**: `label`, `dir`, `onClick(shiftKey)`. Shows neutral, up and down arrows. Keyboard-focusable.
- **`<CalendarView>`**: props `mode: 'month'|'week'|'day'`, `date`, `items`, `onMove`, `onResize`, `onCreate`. State from URL query (`mode`, `date`). `usePointerDrag({holdMs:350, slop:4, edge:40})` hook. Optimistic overlay: `pending` map merged over `items`.
- **`<GanttChart>`**: props `tasks`, `dayWidth`, `sorts`, `filters`, `onChangeDates`. Splitter as a `<Splitter>` component. State: scroll, drag session, filter panel open.
- **`<KanbanBoard>`**: props `lists`, `cards`, `lanes?: 'none'|'priority'|'projects'`, `onMove(cardId, listId, pos)`. State: drag session, filter (late/blocked), arrow focus index.
- **`<MindmapCanvas>`**: props `nodes`, `edges`, `focusId`, `onFocus`, `onLink(from,to,kind)`. State: pan/zoom transform, drag session, focus layout. Layout from a pure `layoutFocus(graph, focusId)` function.
- **`<DocTable>` and `<SheetView>`**: props `model`, `onChange(model)`. Model is the plain `{rows, w, al, cf}` structure. State: selection range, undo stack, formula bar text. Keep the model pure, as `docs-table-model` does.
- **`<EntityMarks>`**: props `text`, `catalog`, `onOpen(entityId)`. Pure `linksIn(text, catalog)`; async AI pass via a `useEffect` and a query.
- **`<FolderTree>`**: props `folders`, `selectedId`, `search`, `onSelect`. ARIA tree pattern with `aria-expanded`.
- **Theme**: a `ThemeProvider` sets `data-theme` and `data-color-mode` on `<html>` and exposes the `--tp-*` tokens as CSS variables.

## 6. Variants worth offering

1. **Sheet-first tables**: the full-screen spreadsheet (`DocsTableSheet`) as the default for every table, with the inline bar only as a shortcut.
2. **Kanban lanes by priority or project**: keep the three modes (flat, priority rows, project nesting) as one switch, or drop two of them.
3. **Mindmap focus vs. static layout**: focus-gather on click (current) against a fixed hierarchical layout with a toggle.
4. **Skin set**: `classique` plus `retro` (square, 0px radii) against the rounded `cristal` and `tonal` family, so the owner can veto the corner style.
5. **Calendar touch hold**: 350 ms hold to drag (current, safe on phones) against immediate drag on desktop only.
