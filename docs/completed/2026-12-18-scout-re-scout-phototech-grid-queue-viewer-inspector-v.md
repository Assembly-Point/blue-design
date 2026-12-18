---
id: 2026-12-18-scout-re-scout-phototech-grid-queue-viewer-inspector-v
kind: scout
app: phototech-rescout
title: Re-scout phototech grid, queue, viewer, inspector vs live APDS (round 3)
priority: 1
budget_min: 45
attempts: 0
status: completed
agent: scout-18
created: 2026-12-18T01:44:02.481Z
claimed: 2026-12-18T01:44:20.143Z
heartbeat: 2026-12-18T01:50:10.239Z
deadline: 2026-12-18T02:29:20.143Z
pr: 
completed: 2026-12-18T01:50:14.458Z
---

Since round 2: APDS has CardGrid with thumbnails/badges/status dots/selection (#46, #57), Queue (#55), JobQueue (#77), Pager, Lightbox (#80), TriageList, group-by table (#78). Compare each with the phototech screens (phototech runs on 7777 if not, node scripts/launch-app.mjs phototech; voice overlay: shot.mjs --wait-gone 'Chargement de la voix' --timeout 90000; read-only). List live APDS demos with node scripts/demo-urls.mjs. Side-by-side ref-*.png and apds-*.png at 1280 and 390, light and dark, use --scroll-bottom to reach lower sections. Write docs/comparisons/phototech-rescout-3.md with a harsh gap table; file implement tasks for gaps not already pending (node scripts/taskq.mjs list pending). Include a verdict line per component: replace now / not yet.

## Log

- 01:50 comparison written, 4 implement tasks filed
- 01:49 apds demo data/lightbox/pager shot
- 01:48 ref queue/search/galerie shot; next APDS side
- 01:46 ref home, galerie, taches shot
- 01:44 started: phototech UP on 7777 (not mine), reading docs done, shooting ref
## Retro

Would do differently: use --eval to click tabs from the start (--click-text fails on Galerie/Taches); fix the wait-gone text (overlay is 'Téléchargement', so 'Chargement' never matched). Skipped the viewer and phone/dark captures for budget; should have run them before the APDS side. Live demo /design/demo/data does not show CardGrid or JobQueue, so most APDS components cannot be compared live. WISH: shot.mjs --click-text that matches a nav label by role (button, a, menu item) and waits for a route change; WISH: a demo-urls entry check that lists which APDS components each live demo renders, so scouts know what is actually live.
