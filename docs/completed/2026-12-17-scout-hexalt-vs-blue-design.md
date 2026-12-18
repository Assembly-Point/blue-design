---
id: 2026-12-17-scout-hexalt-vs-blue-design
kind: scout
app: hexalt
title: Hexalt vs Blue Design
priority: 2
budget_min: 40
attempts: 0
status: completed
agent: scout-6
created: 2026-12-17T23:06:59.993Z
claimed: 2026-12-17T23:15:01.328Z
heartbeat: 2026-12-17T23:23:53.428Z
deadline: 2026-12-17T23:55:01.328Z
pr: 
completed: 2026-12-17T23:23:59.877Z
---

Reference: Hexalt-1 (launch.bat). Game UI, panels, mobile. Compare with Blue Design.

## Log

- 23:23 comparison written, 5 implement tasks filed; writing retro
- 23:23 comparing; writing comparisons/hexalt.md
- 23:23 Blue Design home shots taken; no paged viewer found in packages/ui
- 23:21 shots: home desktop, mobile, dark, play
- 23:19 hexalt
- 23:17 launching
## Retro

Do differently: launch-app.mjs blocked the shell for 2 min, so start it in background first. /play is WebGL and times out headless shot.mjs (30 s): skip it or use a longer timeout. Wait 2-3 s before shots (--wait 3000) or the page is blank. WISH: shot.mjs --timeout flag and a --skip-webgl option. WISH: a catalog or index of Blue Design components with their file paths, so scouts stop grepping packages.
