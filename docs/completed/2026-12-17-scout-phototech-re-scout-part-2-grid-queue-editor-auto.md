---
id: 2026-12-17-scout-phototech-re-scout-part-2-grid-queue-editor-auto
kind: scout
app: phototech-live
title: Phototech re-scout part 2: grid, queue, editor, Auto Subs
priority: 2
budget_min: 60
attempts: 0
status: completed
agent: scout-11
created: 2026-12-17T23:46:20.190Z
claimed: 2026-12-17T23:47:25.054Z
heartbeat: 2026-12-17T23:54:21.834Z
deadline: 2026-12-18T00:47:25.054Z
pr: 
completed: 2026-12-17T23:58:34.439Z
---

# Phototech re-scout part 2 (photo grid, queue, editor, filters, Auto Subs)

Start from the boot notes in docs/comparisons/phototech-grid-queue-metadata-editor-filters.md. Wait for the voice overlay to clear (poll innerText for "Telechargement de la voix" or "Chargement de la voix"), then click Photos (sidebar) and the sub-item "Galerie" directly, not via hover.
shot.mjs now has `--wait-gone "Chargement de la voix" --timeout 90000` and `--wait-text "..."` (they run before `--click-text`), so one call can wait out the overlay and then click. Budget is 60 minutes: take your time on this app, it is the most important reference.
Screens: photo grid, queue (tab-queue, "Importation" status bar), metadata editor, filters, Auto Subs node editor (Video et audio > Sous-titres). Read-only. Screenshots ref-*.png in the same tmp folder.
Acceptance: each screen has a ref-*.png and a row in the comparison table with gap level.

## Log

- 23:54 shots: home, galerie, tasks done; next editor + autosubs
- 23:48 voice overlay text is Telechargement; shooting home after gone
## Retro

Would have shot the queue and editor screens in the first 10 minutes by reading the DOM for the reconnect state first, instead of fighting click-text (failed on hidden matches). Use a locator with a visibility filter from the start. WISH: a shot.mjs --click-visible-text option that waits for visibility, and a taskq note on the voice overlay text (accents differ from the boot notes). WISH: phone and dark shots of the grid and editor screens in one run.
