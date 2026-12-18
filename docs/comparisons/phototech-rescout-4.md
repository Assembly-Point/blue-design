# Phototech re-scout 4 (2026-12-18, scout-23)

Reference: vvd-photo-metadata (Phototech, `http://127.0.0.1:7777`, already running, not started by me, left running). Read-only. Live APDS: https://alderoberge.com/design (Bleuet farm pages). The live site may lag the newest merges (Gantt, node graph dock and viewer detection boxes merged after round 3 were visible; the photo album shows no selection or filters).

Onboarding blocker from the last scout is solved: the voice-download overlay (`.orv-vl`) is cancelled with `--wait 6000 --eval` on `[data-vl='cancel']`. Recipe in `docs/APPS.md`.

## Screenshots (tmp/parity/phototech-rescout-4/)

| Shot | Path |
| --- | --- |
| Phototech home | ref-home.png |
| Phototech gallery 1280 | ref-gallery.png |
| Phototech gallery 390 | ref-gallery-phone.png |
| Phototech Tâches | ref-tasks.png |
| Phototech queue/viewer attempt (viewer did not open) | ref-viewer.png, ref-queue.png |
| APDS viewer 1280 light | apds-grading.png |
| APDS viewer 1280 dark | apds-grading-dark.png |
| APDS viewer 390x844 | apds-grading-phone-844.png |
| APDS album 1280 | apds-photos.png |
| APDS inspector docked | apds-inspector.png |
| APDS variants index | apds-variants-index.png (not viewed, file only) |

## Capability table

| Capability | Reference (Phototech) | APDS | Gap |
| --- | --- | --- | --- |
| Grid cards, thumbnails | Dense 3-column cards, captions with place and person, video duration badge (0:12, 0:09) | 4-column static cards, captions, no thumbnails badges | med |
| Selection | Not confirmed in this pass (the viewer click did not open) | None visible | high |
| Result bar and count | Count in the gallery header not captured | "8 photos" count only | med |
| Filters | Sidebar "Recherche" entry, search route; facets not captured | None on album | high |
| Queue / pipeline (Tâches) | Pause, Resume, Stop, counters (waiting, running, success, errors), progress with rate, watched folder card with interval | No equivalent in the routes checked | high |
| Viewer toolbar | Single line toolbar | Wraps and clips at 390 (zoom and fit buttons cut, page "1" cut) | high on phone |
| Viewer detection layers | Not captured | Layer checkboxes with counts (Berries spotted 112, Bees 2, Suspect spots 6) | not checked |
| Inspector sections | Not captured (no photo opened) | Task stars, Plan section with status select and estimate, pager 1/3, Revert, Apply changes | not checked |
| Keyboard | Not checked | Not checked | not checked |
| Dark mode | Not checked on Phototech | APDS viewer dark is clean, toolbar and boxes visible | low |
| Phone 390 | Gallery 390 fine, sidebar becomes top bar | Viewer cramped, action row cut by footer and tab bar | high |

## Verdicts

- Grid cards (album): **not yet**. Static grid; no selection, badges or result bar.
- Filters / search: **not yet**. None on the APDS album.
- Queue / pipeline (Tâches): **not yet**. No APDS equivalent in the routes checked.
- Viewer toolbar: **almost** on 1280 light and dark; **not yet** at 390 (clipped).
- Viewer layers: **not checked** (APDS has layer checkboxes with counts; compare on a Phototech photo next round).
- Inspector sections: **not checked** on the Phototech side; APDS docked inspector shows a clean section pattern.
- Keyboard: **not checked** this round.
- Phone 390: **not yet** for the viewer.

## Top 3 gaps

1. Queue / pipeline (Tâches): pause, resume, stop, counters, rate. Task `2026-12-18-implement-jobpipeline-component-pause-resume-stop-stage-co`.
2. Photo album: multi-select, filters, badges, result bar. Task `2026-12-18-implement-photo-album-multi-select-filters-badges-and-resu`.
3. Viewer at 390: toolbar and action row clipped. Task `2026-12-18-implement-viewer-at-390px-toolbar-and-action-row-not-clipp`.

## Not done (time)

Phototech photo viewer, its layers, its inspector and keyboard were not captured: the click on a gallery card did not open the viewer (the selector used was wrong). Next scout: click a card by its link (`read` the grid DOM first), then compare the inspector sections and the layer toggles.

## Code references

- Phototech gallery and tasks: `C:\Users\demersa\Documents\GitHub\vvd-photo-metadata\src\vvd_photo\web\static\app.js` (routes `/gallery`, `/tasks`), `onboarding.js`, `orville-voice-loader.js`.
- APDS: `packages\ui` and `apps\site` (Bleuet pages), catalog entries under `packages\*\src\catalog.ts`.
