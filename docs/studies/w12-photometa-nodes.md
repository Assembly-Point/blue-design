# W12 study: vvd-photo-metadata node editor, maps, tables, settings

Scope: `C:\Users\demersa\Documents\GitHub\vvd-photo-metadata\src\vvd_photo\web\static\` (main tree only; `.claude\worktrees\*` ignored). Read-only. Excerpts via Grep/sed; no whole-file reads.

Sizes: `autosubs-studio.js` 3615 lines, `places-map.js` 2104, `app.js` ~41k, `autosubs-editor.js` 1446, `entities-graph.js` 649, `inspector-sections.js` 753, `theme-core.js` 469.

## 1) Inventory

| Feature | File | Key names |
|---|---|---|
| Subtitle Studio node graph (workflow editor) | `autosubs-studio.js` | IIFE, `S` state (`graph`, `sel`, `undo`, `redo`, `run`, `issues`, `view {x,y,k}`), `addNode`, `removeNodes`, `disconnectNodes`, `replaceNode`, `renameNodeInline`, `dropNode`, `fitView`, `doUndo`/`doRedo`, `commit`, `histPush`, `runGraph`, `setGraph`, `validateNow`, `scheduleValidate`, `exportGraphFile`, `failedNodes`, `pausedNodes`, `reviewNodeHtml` |
| Node palette and picker | `autosubs-studio.js` | `stu-item` (draggable, `data-add`), `stu-cat` groups, `S.showStubs`, `pk-i` / `pk-c` quick-add list |
| Node card rendering | `autosubs-studio.js` | `.sn`, `.sn-h` (drag handle), `.sn-st` status dot, `.sn-badge`, `.sn-acts`, `.sn-act`, preview modes (`PV_THUMB`, `PV_WAVE`, `PV_STYLE`), semantic zoom (`ZOOM_DETAIL_K`, `detailRows`) |
| Node history panel | `autosubs-studio.js` | `#stuHistPanel`, `#stuHistList .hi`, `histRender` |
| Context menu | `autosubs-studio.js` | `.stu-ctx`, `.stu-ctx-i`, nested `.stu-ctx-sub`, `kbd` shortcut hints |
| Minimap | `autosubs-studio.js` | `.stu-mini` canvas, draws nodes as `fillRect` in category colour |
| Persistence and drafts | `autosubs-studio.js` | `persistDraft`, `lsSet`/`lsGet`; keys `vvd-studio-previews`, `vvd-studio-stubs`, `vvd-studio-sfx`, conversation store |
| Run progress and review | `autosubs-studio.js` | `.rf` review flow (`.rf-stage`, `.rf-prog`, `.rf-ch`, `.rf-badge`, `.rf-confirm`), `.stu-pend-bar`, `.stu-prog`, `.stu-line.error/.warn` |
| Subtitle editor (classic) | `autosubs-editor.js` | `setEditorUrl`, `clearEditorUrl`, `onPopEditor`, `reopenEditor`; `.ase-btn`, `.ase-split`, `.ase-block`, `.ase-hl` |
| Places map (2D) | `places-map.js` | Leaflet `L.map`, OSM raster tile layer, `leaflet.heat` (`heatLayer`), `CLUSTER_PX = 56`, `clusterPoints`, `fitMapToLocations` (`fitBounds(...pad(0.12))`), `destinationPoint` (OSM proposal ring), `showOsmProposalPanel`, `renderFiltersPanel`, `initPanelControls`, `openPanel`/`closeEditPanel` |
| Entities graph | `entities-graph.js` | `loadGraph`, `renderGraph`, `selectNode`, `renderNodeDetails`, `openGraphLinkModal`, `confirmGraphLink`, `ensureMapPicker`, `setMapPoint` |
| Things mindmap | `app.js` ~29156-29292 | `thingsMindmapNodeSize`, `buildThingsMindmapNode` |
| Sortable tables | `app.js` | `applyLicenseTableSort`, `initLicenseTable` (`#licenseTable`, `aria-sort`), `#taskMgrTable th[data-sort]` (~4360), `#watcherTable th.sortable` (~39981-40096, `tabIndex=0`, keyboard sort) |
| Settings tab | `app.js` ~34638 | `initSettingsTab`, `loadSettings` (`GET /api/settings`), `showFeedback` (`text-danger`/`text-warning`), `chkThingsEnabled`, `chkPlacesEnabled`, `chkTranscriptionEnabled`, `chkDirectoryImportEnabled`, `inpCatalogRoot` |
| Settings theme picker | `theme-core.js` | `renderSettingsThemePicker(style, mode)` (line 363) |
| Themes | `themes/*.css` | `default`, `aero`, `macos`, `ios26`, `material`, `win11`, `win98`, `dark-*`, shared `_kit.css`, `_pills.css` |
| Tests | `tests/test_forced_dark.js`, `tests/test_place_prep.js` | not read in depth |

No 3D view was found in the main tree. `places-map.js` is 2D Leaflet only. Three.js/WebGL/globe hits are absent (the only `translate3d` hits are CSS transforms in `app.js`). Do not port a 3D map from this repo.

## 2) How the best ones work, and why they are good

**Studio graph undo/redo (`commit`, `doUndo`, `doRedo`, `histPush`)**
- Every mutation calls `commit()`, which pushes a JSON snapshot to `S.undo` (capped at 100) and clears `S.redo`.
- Undo/redo swap whole graph snapshots and call `afterChange()`; a history panel lists events (`undo`, `redo`, `restore`, `edit`) with timestamps (`HIST`, capped at 300).
- Good: simple, correct, and covers every operation with no per-command code.

**Live validation (`scheduleValidate` -> `validateNow`)**
- A 35 ms debounced `POST /validate` returns `issues` with `level` and `node` ids; `issuesByNode()` maps them to per-node error badges (`.sn-badge`).
- Good: errors appear while editing, not only on run.

**Semantic zoom (`ZOOM_DETAIL_K = 1.25`, `detailRows`, `detailFit`)**
- Zoomed out, a node shows a preview; zoomed in, it lists its config as `label / value` rows, only if the node's user-sized height has room. Node size never changes on zoom.
- Good: layout stays stable while detail appears.

**Node cards with category identity (`catColor`, `.sn-h`, `.sn-st`)**
- Twelve category colours (`Inputs #4da3ff`, `Media #3ddc97`, `Transcription #ffb454`, ... `Utility #9aa4b2`). The header gradient uses `--cc`. The colour shows only on hover, selection, running/paused or error ("calm canvas" comment at line ~581).
- Good: colour carries meaning without making a dense canvas noisy.

**Map clustering and heat (`clusterPoints`, `CLUSTER_PX = 56`, `heatLayer`)**
- Points are bucketed in screen pixels (`Math.round(xy.x / 56)`), so clusters are stable per zoom. A heat layer shows density; `maxZoom: 15` on the heat layer.
- Good: works at any density without a marker library.

**Sortable tables with `aria-sort` (`applyLicenseTableSort`, watcher table)**
- Sorts a column, then ties by `dataset.name` using `localeCompare(..., "fr")`. Each sortable `th` gets `aria-sort` ascending/descending/none; `th.sortable` gets `tabIndex=0` and keyboard handling.
- Good: matches the project rule on keyboard-focusable headers and accessible sort state.
- Gap: the sort icon is not clearly visible as a three-state arrow in the code read; check the CSS before copying.

**Settings feedback (`showFeedback`)**
- One helper sets text and toggles `text-danger` / `text-warning`, so save results are inline and colour-coded.

## 3) Flaws and what to avoid

- **Size and coupling:** `autosubs-studio.js` is a 3615-line IIFE that builds markup and CSS as long JS string concatenations (`st.textContent = "..." + "..."`). Avoid this; use components with real CSS modules or Tailwind.
- **Hard-coded colours:** `#ffd34d`, `#5ec27a`, `#d9534f`, `#ff8b8b`, `#3ddc97`, `#ffb454` appear as literals next to `var(--acc)`, `var(--panel)`, `var(--line)`. Map every literal to a token.
- **Fallback colour `#a33` and `#555`:** unknown node types render in a red fallback, which reads as an error. Use a neutral token.
- **Whole-graph snapshots:** `JSON.parse(S.undo.pop())` copies the full graph per edit; fine at this size, poor for large graphs. Use patch-based history if graphs grow.
- **Raw `innerHTML` with `esc()`:** every node and palette row is HTML string concatenation. Replace with React rendering and escape by default.
- **Map click swallowing:** `swallowNextMapClick()` (places-map.js line 57) is a workaround for Leaflet click events. Avoid event-suppression hacks; use Leaflet's own event model.
- **Direct OSM tile use:** `tile.openstreetmap.org` is hit directly with no attribution or usage-policy note in code read. Check policy before production.
- **Bilingual strings inline:** `L("fr", "en")` pairs are scattered in logic. Move to the i18n file (project rule).
- **Persistence in localStorage without versioning:** keys such as `vvd-studio-previews` have no schema version. Prefix and version keys.

## 4) Design tokens seen

Studio (`autosubs-studio.js`, injected CSS):
- Vars used: `--panel`, `--panel2`, `--panel` with `--line`, `--text`, `--mut` (muted), `--acc` (accent), `--inset` (input bg), `--stu-shadow`, `--bg`.
- Radii: 5px (items), 6px (buttons, inputs), 8px (menus, drop zones), 10px (history panel, review cards), 12px (dialogs), 14px (node icon in `.ni-ico`), 9px (badge), 50% (status dots).
- Font: `Lexend, sans-serif` (studio); `font: inherit` on buttons.
- Spacing: 4px / 6px / 8px / 10px / 12px / 16px / 18px paddings; node header height 28px, row height 20px, preview 58px, thumb 108px, progress 24px.
- Shadows: `0 10px 34px rgba(0,0,0,.45)` (panels), `0 12px 40px rgba(0,0,0,.5)` (dialogs), `0 8px 28px var(--stu-shadow)` (menus).

Global theme (`themes/default.css`, `themes/aero.css`):
- `--font-sans: 'Public Sans'` (default); `Segoe UI` (aero); `--font-mono: Consolas` (aero); `--accent-primary` drives `--t-pri-bg` and hover with `color-mix(in srgb, ... 88%, black)`.
- Theme files: `default, aero, macos, ios26, material, win11, win98, dark-aero-macos, dark-kit`.

## 5) "Port to React" notes

Components and props:
- `<GraphEditor graph onChange onRun issues />`: owns `view {x,y,k}`, `selection`, `undo/redo` stacks. State via Zustand (`useGraphStore`); server data (`/validate`, run status) via TanStack Query.
- `<NodeCard node status issues selected onDragStart onSelect onPortDrag onContextMenu />`: semantic zoom via `zoom` prop; `detailRows(node)` as a pure helper.
- `<NodePalette categories onAdd showStubs />`: groups by category, search filter, drag source.
- `<ContextMenu items anchor onClose />`: nested submenus (`children`), `disabled`, `danger`, `shortcut`.
- `<HistoryPanel entries onRestore />`: list of `{t, kind, text}`.
- `<Minimap nodes view onNavigate />`: canvas, reuses category colour map.
- `<RunReview steps currentIndex onSelect />`: progress bar with done/skipped/current segments.
- `<PlacesMap points heat cluster onSelect />`: Leaflet via `react-leaflet` or a wrapper; `clusterPx = 56`; `fitBounds` with `pad(0.12)`.
- `<SortableTable columns rows sortKey sortDir onSort />`: renders `aria-sort`, `tabIndex=0`, Enter/Space to sort.
- `<SettingsFeedback message tone />`: `tone: 'error' | 'warning'`.

State needed: graph (nodes, edges, groups), view, selection, undo/redo, issues by node, run snapshot, palette filter, showStubs, preview toggle, sfx toggle, draft persistence key with version.

## 6) Variants worth offering

1. **Calm canvas (current):** colour only on hover, selection, run or error; neutral cards otherwise.
2. **Always-coloured canvas:** category colour always visible; denser but scannable for large graphs.
3. **Semantic zoom off:** no config rows at any zoom; simpler, faster rendering.
4. **Map: heat + clusters (current) vs. pins only:** pins with popups for small point sets.
5. **Table: icon-sort headers (three-state arrows) vs. click-only headers:** the project rule requires icons; choose arrow style and whether sort ties use name.
