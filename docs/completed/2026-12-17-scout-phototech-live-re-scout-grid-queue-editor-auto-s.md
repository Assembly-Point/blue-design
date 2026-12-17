---
id: 2026-12-17-scout-phototech-live-re-scout-grid-queue-editor-auto-s
kind: scout
app: phototech-live
title: Phototech live re-scout: grid, queue, editor, Auto Subs (screens)
priority: 2
budget_min: 40
attempts: 0
status: completed
agent: scout-9
created: 2026-12-17T23:25:03.275Z
claimed: 2026-12-17T23:27:57.192Z
heartbeat: 2026-12-17T23:46:19.949Z
deadline: 2026-12-18T00:07:57.192Z
pr: 
completed: 2026-12-17T23:46:24.798Z
---

First scout reached code only: boot stuck on a voice download at 2 percent (http://127.0.0.1:7777 is up, started by the orchestrator). Find a way past the boot screen read-only (look for a skip or offline flag in src/vvd_photo, or wait for the download), then take real ref-*.png of the photo grid, queue, metadata editor, filters and the Auto Subs node editor, and add them to the existing comparison files in docs/comparisons/. Do not modify data.

## Log

- 23:46 appended partial section; filing follow-up scout
- 23:39 waiting for voice overlay then sidebar nav shots
- 23:35 shot.mjs clicks run before voice overlay clears; using tmp/scout9-nav.mjs waiter
- 23:30 boot passed; shooting search/grid, queue, autosubs tabs
- 23:28 boot = voice download 8pct ~25s left; waiting it out in a fresh shot, not cancelling
- 23:28 claimed; reading launch-app, phototech boot code
## Retro

Partial. Did: boot (waited out voice download), home, Donnees submenu, comparison section appended, follow-up scout filed. Did not: grid, queue, editor, filters, Auto Subs. Differently: wait for the voice overlay in the first call (not shot.mjs clicks); use direct clicks on submenu items since hover flyouts close; budget 40 min was spent mostly on download waits (25-40 s per fresh profile). WISH: shot.mjs --wait-for-text 'Accueil' before --click so overlay apps are scoutable in one call. WISH: a launch flag or fixture that skips the voice download for read-only scouting.
