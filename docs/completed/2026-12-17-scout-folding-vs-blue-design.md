---
id: 2026-12-17-scout-folding-vs-blue-design
kind: scout
app: folding
title: Folding vs Blue Design
priority: 2
budget_min: 40
attempts: 0
status: completed
agent: scout-2
created: 2026-12-17T23:06:59.835Z
claimed: 2026-12-17T23:07:42.748Z
heartbeat: 2026-12-17T23:10:27.560Z
deadline: 2026-12-17T23:47:42.748Z
pr: 
completed: 2026-12-17T23:10:37.045Z
---

Reference: Folding (npm run dev, 5173). Editor, wizard, chat panels. Compare with Blue Design.

## Log

- 23:10 comparison written, 3 implement tasks filed; wrapping up
- 23:09 ref shots done; Blue Design side
- 23:08 Folding dev up on 5173; taking screenshots
- 23:07 claimed; reading Folding README and launching on 5173
## Retro

Did: launched Folding v6 dev (5173), 3 shots ref + 2 Blue Design demo shots, compared via code for colour picker, keys, wizard, gizmo. Would do differently: take clicked shots of the colour popover and wizard (shot.mjs --click) instead of reading code only; check Blue Design /design/ page screenshot (failed once with uv_spawn, retry worked). WISH: shot.mjs --click needs a text selector option (e.g. --clicktext) so popovers can be opened without knowing css; WISH: a taskq command to print the body of a scouted reference file path list (scripts/refmap) so scouts skip manual search for Blue Design equivalents; WISH: a skill-free way to run bash that avoids fork errors (use PowerShell fallback noted in LOOP).
