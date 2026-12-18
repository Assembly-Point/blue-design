---
id: 2026-12-17-scout-autobots-dashboard-vs-blue-design
kind: scout
app: autobots
title: Autobots dashboard vs Blue Design
priority: 3
budget_min: 40
attempts: 0
status: completed
agent: scout-10
created: 2026-12-17T23:07:00.465Z
claimed: 2026-12-17T23:46:44.509Z
heartbeat: 2026-12-17T23:48:07.124Z
deadline: 2026-12-18T00:26:44.509Z
pr: 
completed: 2026-12-17T23:49:10.947Z
---

Reference: autobots (run.bat, 4790). Dashboard, logs, charts. Compare with Blue Design.

## Log

- 23:48 ref shots done (home, dark, phone); Blue Design demo+home shot; finding charts demo
- 23:47 ref home shots taken; splash still showing, retry with longer wait
- 23:46 claimed autobots scout; checking running app
## Retro

Would start shots with --wait 4000 (autobots splash hides UI at 0-3 s) and check Blue Design mobile and charts demo before writing gaps; --click-text 'Charts' finds nothing on /design/demo so a route for the charts demo is needed. Gaps for mobile bar and BarChart marked verify/not verified where not seen.
WISH: a shot.mjs --wait-for-selector or --wait-text option so splash screens are not captured.
WISH: a route list (URL per component demo) in docs/APPS.md or the catalog so scouts can jump to the Blue Design demo of a component.
