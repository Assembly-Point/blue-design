---
id: 2026-12-18-scout-re-scout-node-editor-round-3-live-apds-vs-auto-s
kind: scout
app: node-rescout-3
title: Re-scout node editor round 3: live APDS vs Auto Subs after cards, chrome, panel, menus
priority: 1
budget_min: 45
attempts: 0
status: completed
agent: scout-20
created: 2026-12-18T02:06:08.599Z
claimed: 2026-12-18T02:06:32.107Z
heartbeat: 2026-12-18T02:10:46.150Z
deadline: 2026-12-18T02:51:32.107Z
pr: 
completed: 2026-12-18T02:10:53.188Z
---

Since round 2 APDS merged: node cards (#68), titles sized (#84), chrome with toolbar, dot grid and minimap (#71), phone layout (#82), bottom panel (#74), inspector (#64), workflows (#67), File/Edit menus (#88). Re-measure /design/demo/graph LIVE against the Auto Subs editor (phototech on 7777; voice overlay: shot.mjs --wait-gone 'Chargement de la voix' --timeout 90000; path Video et audio > Sous-titres auto; read-only: never run, save, import or edit). Side-by-side ref-*.png and apds-*.png at 1280 and 390, light and dark; also test with 100 generated nodes if the demo has a stress option (otherwise note it as missing) and keyboard (Tab, arrows, Delete). Write docs/comparisons/node-rescout-3.md with a harsh gap table and a verdict line: replace now / not yet, with the 5 biggest remaining gaps ranked; file implement tasks for gaps not already pending (node scripts/taskq.mjs list pending).

## Log

- 02:10 comparison written, 5 implement tasks filed
- 02:09 APDS keyboard shot; no stress option in demo (noted)
- 02:09 APDS graph light/dark/390 shot
- 02:09 ref light/dark/390 done; next APDS
- 02:06 shooting reference autosubs (7777 already up)
- 02:06 claimed; reading shot.mjs, starting screenshots
## Retro

Differently: check the --contextmenu selector on the reference before the run (it failed), and test keyboard with a focus-ring check via --eval document.activeElement before shots. Demo has no stress option, so 100-node test was impossible without importing JSON: said so. Reference phone is poor too. WISH: a shot.mjs --eval-then-shot flag that waits for a selector; a demo stress/sample picker entry generator for graphs.
