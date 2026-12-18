# Comparison: Phototech grid, queue, metadata editor, Auto Subs vs Blue Design (re-scout part 2)
Task: 2026-12-17-scout-phototech-re-scout-part-2-grid-queue-editor-auto. Scout: scout-11. Date: 2026-12-17.

## Evidence (all live, read only; nothing saved, edited or imported)
Reference: http://127.0.0.1:7777/ (Phototheque, "Orville" shell). Voice overlay text is "Telechargement de la voix" (with accents); waited out with a Playwright waiter.
Folder: `tmp/parity/2026-12-17-scout-phototech-live-re-scout-grid-queue-editor-auto-s/`
- `ref-home.png`, `ref-boot.png`: home and voice download overlay (progress, Annuler).
- `ref-galerie.png`: photo grid (Galerie), 3 columns, video duration badges, captions with title, people names.
- `ref-tasks.png`: Taches queue (Importation en pause, 1365 a traiter, stat tiles, progress, Importer/Reprendre/Arreter, watched folder with interval select).
- `ref-editor-loaded.png`: three-pane photo workspace: folder tree with Taille/Fichiers columns, viewer with floating toolbar and Visages/Choses/OCR toggles, metadata panel (stars, heart, flag, Titre, Description, Personnes with "Identite confirmee" and "Ce n'est pas" action, Reanalyser, Appliquer les modifications).
- `ref-editor.png`: reconnect dialog "Orville met plus de temps que prevu a repondre" with last server activity and GPU/VRAM/CPU/RAM bars (a real state, not a mock).
- `ref-autosubs.png`: Auto Subs node editor (Sous-titres standard, 12 noeuds, minimap, Lancer, Problemes 1, Execution, Logs, Revue humaine, A verifier, AI workflow assistant).
- `ref-avance.png`: Avance submenu.
- Blue Design: `blue-design-data.png`, `blue-design-data-phone.png` (https://alderoberge.com/design/demo/data, Timeline with Day/Week/Month and date ruler, mind map, document editor). The demo prints 401 on one resource.

## Reference code (vvd-photo-metadata, read only)
- `src/vvd_photo/web/static/index.html` lines 228 to 264: nav tabs. `tab-queue` is the Taches item under Avance.
- `src/vvd_photo/web/static/app.js` lines 9963 to 10102: tree columns (`TREE_COLUMNS`, `buildTreeColumnHeader`), persisted.
- `app.js` lines 14604 and 15169 to 15235: viewer with face selection regions (`viewerAllSelectionRegions`).
- Auto Subs graph and workflow code: search `autosubs` in `app.js` and `src/vvd_photo/web/static/`.

## Blue Design side
- `packages/charts/src/NodeEditor.tsx` (394 lines): pan, Ctrl+wheel zoom, pins and wires, minimap, loop-safe connections, semantic zoom, undo/redo. This is the strongest match for the Auto Subs canvas.
- `packages/data/src/CardGrid.tsx` (80 lines): card grid, no thumbnails, no multi-select, no status dot.
- `packages/data/src/Inspector.tsx` (272 lines): inspector panel, no collapsible titled sections with menus, no rating/flag/people rows, no footer action pair.
- `packages/data/src/Gantt.tsx` (76 lines) and `gantt-model.ts`: timeline with Day/Week/Month and a date ruler in the demo. Not in scope here.
- `packages/data/src/DataTable.tsx`, `table-parts.tsx`: sort, resize, reorder, column menu (parity or better, see earlier comparison).
- No queue or job-status component, no image viewer with detection layers, no reconnect or server-activity dialog.

## Table
| Capability | Reference (phototech) | Blue Design | Gap |
| --- | --- | --- | --- |
| Photo grid: thumbnails, captions, badges, multi-select | `ref-galerie.png`, grid in `app.js` | `CardGrid.tsx` exists, no thumbnail, selection or status | high |
| Folder tree with size and file-count columns and status dots | `ref-editor-loaded.png` | `Tree.tsx` + `DataTable` columns (no status dot, no counts) | med |
| Job queue: stat tiles, progress bar, pause/resume/stop, failures with retry | `ref-tasks.png` (`tab-queue`) | none (Gantt is planning) | high |
| Watched folder with interval select and "scan now" | `ref-tasks.png` | none | med |
| Viewer floating toolbar (move, crop, zoom 100 percent, auto-enhance) | `ref-editor-loaded.png` | none (no image viewer) | high |
| Detection layer toggles on the image (Visages, Choses, OCR with counts) | `ref-editor-loaded.png` | none | high |
| Metadata panel: rating stars, heart, flag, collapsible sections with ellipsis menu | `ref-editor-loaded.png` | `Inspector.tsx` (panel only) | med |
| People rows with confirmed identity and "not this person" action | `ref-editor-loaded.png` | none | med |
| Footer actions: Reanalyser + Appliquer les modifications (primary right) | `ref-editor-loaded.png` | none | med |
| Node canvas: pan, zoom, wires, minimap, undo | `ref-autosubs.png` | `NodeEditor.tsx` (all present) | low |
| Node run state: Lancer, Lancer le noeud, Arreter, per-node status | `ref-autosubs.png` | none in NodeEditor (no run API) | high |
| Tabs under the canvas: Problemes (count), Execution, Logs, Revue humaine, A verifier | `ref-autosubs.png` | none | med |
| AI workflow assistant input with suggestions | `ref-autosubs.png` | none | med |
| Reconnect dialog with last server activity and CPU/GPU/RAM bars | `ref-editor.png` | none | med |
| Voice or model download overlay with progress and cancel | `ref-boot.png` | none | med |
| Dense rows and tree column headers | `ref-editor-loaded.png` | `DataTable` sort, resize, reorder | low |

## Verdict
Blue Design already has the node canvas (NodeEditor) and table plumbing. The day-one losses for a phototech user are: the photo grid with thumbnails and selection, the job queue with pause/stop/retry, the image viewer with detection layers, and the metadata panel sections. The Auto Subs node editor is close: it needs run state, problems and logs tabs, and the AI assistant bar on top of the canvas.

Not seen: phone width and dark mode for these screens (the reference is captured at 1280 px light only); the Gantt-like pipeline is not in this app, so the Queue tab serves that role here.

## Tasks filed
- 2026-12-17-implement-photo-grid-cards-thumbnails-multi-select (P1)
- 2026-12-17-implement-job-queue-panel-stats-pause-stop-retry (P1)
- 2026-12-17-implement-image-viewer-toolbar-and-detection-toggles (P2)
- 2026-12-17-implement-inspector-sections-rating-footer-actions (P2)
- 2026-12-17-implement-node-editor-run-state-and-problems-logs-tabs (P2)
- 2026-12-17-implement-reconnect-dialog-with-activity-and-stats (P3)
