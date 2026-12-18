# Comparison: Phototech grid, queue, metadata editor, filters vs Blue Design
Task: 2026-12-17-scout-phototech-grid-queue-metadata-editor-filters. Scout: scout-7. Date: 2026-12-17.

## Status of the evidence
- Reference live: http://127.0.0.1:7777/ answers (UP), but the app stays on its boot screen ("Téléchargement de la voix", 2 % of 262.9 Mo). Tab buttons (`[data-tab="tab-search|review|queue"]`) are not clickable from the boot state, and every full-page or 30 s screenshot timed out. Only `ref-home.png` (boot screen), `ref-home-dark.png` and `ref-home-phone.png` exist in `tmp/parity/2026-12-17-scout-phototech-grid-queue-metadata-editor-filters/`. The grid, queue, editor and filter screens were NOT seen live. Re-scout needs the voice download finished or skipped before these screens are shot.
- Blue Design live: https://alderoberge.com/design/demo/data renders. Screenshots `blue-design-data.png`, `blue-design-data-phone.png`, `blue-design-data-dark.png` in the same folder. The page shows 401 console errors (demo data resource), not fatal.
- Code evidence is from the reference source (read only).

## Reference (vvd-photo-metadata, `src/vvd_photo/web/static/`)
- `index.html` lines 228 to 264: about 37 nav tabs (search, review, queue, people, things, seances, normaliser, downloader, converter, verify, nouvelles, profile, orville, supers, stitch, sante, statut, weather, wiki, locations, stats, performance, settings, tests, menage, autosubs, lexique, admin, recap, about, privacy, license, history, watcher, activity, dashboard, home, qr, logo).
- `app.js` lines 7865 to 8061: nav tabs can be hidden and reordered (`nav-hidden`, `navTabButtons`).
- `app.js` lines 9963 to 10102: file tree columns (`TREE_COLUMNS`, `treeColumnPrefs`) persisted in localStorage. Drag a header cell to reorder (`dragstart` rewrites the order), a column-menu checkbox list to show or hide, `buildTreeColumnHeader` at line 10046.
- `app.js` lines 857 to 876 and 9829 to 9861: folder tree with lazy children (`renderTreeChildren`, `limit`, `revealed`), per-folder heat and share percent (`buildTreeFolder`, line 10119).
- `app.js` lines 14604 and 15169 to 15235: photo viewer with face selection regions (`viewerAllSelectionRegions`), tied to people.
- Reference strength: dense, keyboard-friendly power-user tables, persisted layout prefs, face regions on the photo itself.

## Blue Design (packages/data, packages/ui)
- `packages/data/src/DataTable.tsx` (145 lines): `TableToolbar`, sticky `thead`, `SortHeader` per column, `aria-sort`, resize via `table.resize`, drag reorder via `table.reorder`, `useVirtual` row windowing (`ROW_H` 36), empty state text.
- `packages/data/src/table-parts.tsx` (340 lines): `SortHeader` (pointer resize, drag payload `text/blue-design-col`), `ColumnMenu` to show, hide and reorder, `SearchBox`, `IconButton`.
- `packages/data/src/use-data-table.ts` (173 lines): table state (sort, prefs, order, resize).
- `packages/data/src/Gantt.tsx`, `CardGrid.tsx`, `Tree.tsx`, `Inspector.tsx`, `Kanban.tsx`, `SheetTable.tsx` also exist. There is no photo grid, queue view or metadata editor component. No image/face region component.
- Demo `apps/site/src/demo/DataDemo.tsx`, route `/design/demo/data`: a 3-row Gantt (no date ruler, no today marker), a 3-node mind map, and an empty document editor.

## Table
| Capability | Reference (phototech) | Blue Design | Gap |
| --- | --- | --- | --- |
| Sortable table headers, aria-sort | yes (tree list) | yes (`SortHeader`) | low |
| Column reorder by drag | yes, persisted | yes (`table.reorder`), persisted? not verified | low |
| Column show/hide menu | yes, checkbox menu, persisted | yes (`ColumnMenu`) | low |
| Column resize | not seen in code | yes (pointer resize) | none |
| Virtualised rows (large lists) | lazy folder children, `limit`/`revealed` | yes (`useVirtual`) | low, not measured |
| Photo grid (thumbnails, multi-select, keyboard) | in tree list + thumbnail list; not seen live | no component | high |
| Queue view (ordered work list, status per item) | yes (queue tab, pipeline) | no list-with-status component (Gantt is planning, not queue) | high |
| Metadata editor (form on selected photo) | yes; not seen live | `Inspector.tsx` exists; no photo metadata fields | med |
| Filters (chips, facets, saved) | not seen live | `TableToolbar` search only; no facet filters in demo | med |
| Face and region annotation on image | yes (`viewerAllSelectionRegions`) | none | high |
| Nav tab hide and reorder | yes (`nav-hidden`) | not checked live | med |
| Empty, loading, error states | boot screen with progress and cancel | empty text only (`emptyText`) | med |
| Dark mode and phone width | reference phone shot exists only for boot screen | demo renders at 1280, 390, dark; no table overflow check done | med, to verify |
| Demo data errors | n/a | demo console shows 401 on a resource | low |

## Verdict
Blue Design has the table plumbing (sort, resize, reorder, column menu, virtual rows) at parity or better. The gaps that a day-one user of phototech would notice are the photo grid with selection, the queue view, the metadata editor fields, and face regions on an image. None of these exist as Blue Design components. The phototech boot flow (voice download with progress and cancel) is a loading-state pattern Blue Design should match before go-live.

## Tasks created
See `docs/pending/` for the `implement` tasks filed from this report (ids in the taskq output).

## Re-scout 2026-12-17 (scout-9): partial, screens still missing

- Boot: the Orville voice download (about 263 MB, 25-40 s per fresh browser profile) blocks the whole UI. Scouts must wait for the overlay (text "Telechargement de la voix") to clear before any click. shot.mjs clicks run before its --wait, so it cannot do this; use a waiter.
- Captured (tmp/parity/2026-12-17-scout-phototech-live-re-scout-grid-queue-editor-auto-s/): ref-boot.png (voice download overlay), ref-home.png (home, sidebar: Photos, Donnees, Video et audio, Creer, Site web, Verification, Avance, A propos), ref-nav-3-Donn_es.png (Donnees submenu: Personnes, Choses, Lieux, Lexique, Carte).
- Not captured: photo grid (Galerie, Recherche flyout), queue, metadata editor, filters, Auto Subs node editor. Hover flyouts close before click, so use a direct click on the sub-item or a route.
- Gap so far: none measured yet. Home is an assistant-first screen; the Photos grid is the core and was not compared.
