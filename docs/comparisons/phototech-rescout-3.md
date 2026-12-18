# Comparison: Phototech (round 3) grid, queue, viewer, inspector vs APDS

Task: 2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v. Scout: scout-18. Date: 2026-12-18.

## Evidence
Reference: http://127.0.0.1:7777/ (already UP, not started by me, not stopped). Read only. Voice download overlay ("Téléchargement de la voix") waited out with `--wait-gone "de la voix" --timeout 150000`. Note: `--wait-gone "Chargement de la voix"` does NOT match (accent and capital C) and returns at once, so the overlay was in the shot.
Nav by `--eval "document.querySelector('[data-tab=tab-queue]')?.click()"` works. `--click-text "Galerie"` / `"Taches"` fails.
Folder: `tmp/parity/2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v/`
- `ref-home.png` (voice overlay, 0 %), `ref-queue.png` (Tâches), `ref-search.png` (Recherche), `ref-galerie.png` (Galerie grid).
- APDS live: `apds-data.png` (https://alderoberge.com/design/demo/data, full page), `apds-lightbox.png` (/demo/lightbox, only a "Enlarged image" diagram shell), `apds-pager.png` (/demo/pager at 390).
- Not captured: viewer/editor screen (photo selected, metadata panel), phone width and dark mode for the reference grid and queue, reconnect dialog. The viewer needs a photo click that `--click-text` could not do; left for round 4.

## Reference screens (vvd-photo-metadata, live)
- Recherche (`ref-search.png`): big search field with camera icon, facet chips (Images et vidéos, Personnes, Lieux, Objets, Date, Fichier), result line "Résultats : 34 872 photos · 5 158 vidéos", Trier (Pertinence), Grouper par (Aucun), "Grouper les similaires" toggle, grid/list toggle, cards with caption title, date ("il y a 3 jours"), "2 photos similaires" in orange, count badges on the thumbnail corner.
- Galerie (`ref-galerie.png`): dense 3-4 column grid, video duration badge (0:10, 0:16) on the thumbnail, two-line caption with title and people names, ellipsis on long names.
- Tâches (`ref-queue.png`): section "Tâches en cours" with count chip; job row (Importation, "en pause", "1365 à traiter", progress bar); status line "En pause -- 1 365 images restantes." with Importer un dossier / Reprendre / Arrêter (destructive red); 4 stat tiles (Total en attente, En cours de traitement, Terminées avec succès, Erreurs / Échecs); progress "34% traité (700/2 065) -- 500 réussi(e)s, 200 en échec" plus "0 photos / minute"; "Dossier surveillé" card with status pill "Actif", path field, Parcourir, interval select "Vérifier toutes les 1 heure", Désactiver / Scanner maintenant; warning row "Passerelle IA : injoignable".
- Bottom status strip on every screen: running-job pill with mini progress, then service dots (autobots, vvd-website-analytics, ...), GPU pill "EQ2950 (2)".
- Sidebar: Photos > Recherche / Galerie, expandable groups, red alert dot on "Avancé" and "Performance".

## APDS side
- Live `/design/demo/data` (`apds-data.png`): Timeline (Day/Week/Month, date ruler, today not marked) and a month Calendar. No card grid, no queue, no job panel is rendered on the live demo.
- Live `/design/demo/lightbox` (`apds-lightbox.png`): the page shows "Enlarged image" with an "Open the diagram" button and no image. The Lightbox component is not shown usefully.
- Live `/design/demo/pager` (`apds-pager.png`): Pager demo rendered at 390.
- Source (parity worktree, origin/main d444029), components exist but are not in the live demo:
  - `packages/data/src/CardGrid.tsx` (226 lines): `media`, `badge`, `status` props, selectable listbox (click, shift, ctrl, arrows, Enter, Ctrl+A), `grid-selection.ts`. Gap: no result-count bar, no group-similar, no sort/group-by controls in the grid itself, no caption layout with two lines in the reference style (check the demo before saying it is missing).
  - `packages/data/src/JobQueue.tsx` (125 lines): status line, four stat tiles, progress with percent, jobs per minute, pause/resume/stop callbacks, retry on failed jobs. Strong match for the reference queue. Gap: no watched-folder card with interval select and "scan now", no "Passerelle IA injoignable" warning row.
  - `packages/data/src/Queue.tsx` (226 lines) and `TriageList.tsx` (232 lines): list with status and retry. Not compared visually.
  - `packages/ui/src/Lightbox.tsx` (235 lines) and `packages/ui/src/Pager.tsx` (104 lines): viewer and paging. No detection-box overlay layer (Visages / Choses / OCR toggles) in the Lightbox.
  - `packages/data/src/Inspector.tsx` (272 lines): panel only. Known gap from round 2 (sections with menus, rating, footer actions): already pending as `2026-12-17-implement-inspector-sections-rating-footer-actions`.
  - No status-strip (bottom bar with running-job pill and service dots) component found in `packages/*/src`.

## Table
| Capability | Reference | APDS | Gap | Verdict |
| --- | --- | --- | --- | --- |
| Photo grid: thumbnails, duration badge, selection | `ref-galerie.png` | `CardGrid.tsx` with `badge`, selection, listbox keys. Live demo does not show it | med (not live) | replace now after a live demo exists |
| Grid caption: title, date, people, ellipsis | `ref-galerie.png`, `ref-search.png` | not verified in source | med | not yet |
| Result count bar (photos / videos counts) and sort / group-by row | `ref-search.png` | none in CardGrid | med | not yet |
| "Grouper les similaires" with "N photos similaires" and count badge on thumbnail | `ref-search.png` | none | high | not yet |
| Job queue: status line, stat tiles, progress, rate | `ref-queue.png` | `JobQueue.tsx` covers all of it | low | replace now |
| Job queue: pause / resume / stop with destructive stop, retry failed | `ref-queue.png` | `JobQueue` callbacks present | low | replace now |
| Watched-folder card: path, browse, interval select, active pill, scan now | `ref-queue.png` | none | med | not yet |
| Service warning row ("Passerelle IA injoignable") | `ref-queue.png` | none | med | not yet |
| Viewer with detection-box toggles (Visages / Choses / OCR with counts) | round 2 notes | `Lightbox.tsx` has no layers | high | not yet |
| Inspector sections, rating, footer actions | round 2 notes | `Inspector.tsx` panel only | high | not yet (task pending) |
| Bottom status strip with running-job pill and service dots | every screen | none | med | not yet |
| Sidebar nav with red alert dot | `ref-queue.png` | not checked live | low | not verified |
| Phone width, dark mode for grid and queue | not captured | not captured | unknown | not verified |

## Verdict
- Replace now: JobQueue (queue status, stats, pause, stop, retry) matches the reference queue. CardGrid is good enough for a basic grid once a live demo shows thumbnails and badges.
- Not yet: grouping similar photos, result-count row, watched-folder card, detection-box viewer, status strip, Inspector sections.
- The live demo is behind the parity worktree: `/design/demo/data` does not show CardGrid or JobQueue. A component that is not on the live demo cannot be checked by a user, so that demo gap is itself a finding.

## Tasks filed
See the taskq output in the report. Existing pending tasks were not duplicated: inspector sections, node-editor run state, reconnect dialog, progress count and ETA, phone polish of queue rows, filter chips and facets.
