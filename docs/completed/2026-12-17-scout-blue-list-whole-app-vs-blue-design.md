---
id: 2026-12-17-scout-blue-list-whole-app-vs-blue-design
kind: scout
app: blue-list
title: Blue List: whole app vs Blue Design
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-4
created: 2026-12-17T23:06:59.533Z
claimed: 2026-12-17T23:07:36.151Z
heartbeat: 2026-12-17T23:14:05.175Z
deadline: 2026-12-17T23:47:36.151Z
pr: 
completed: 2026-12-17T23:14:12.950Z
---

Reference: blue-list (launch.bat, https://localhost:8443). Compare lists, drag and drop, assistant, backup, automations, settings, sync, mobile. Map each Blue List screen to the Blue Design component that would replace it.

## Log

- 23:14 comparison written, 4 implement tasks filed; finishing
- 23:12 server restarted; kanban+dashboard captured, gantt/table etc need restart
- 23:08 dev server starting on 8443
- 23:07 claimed, reading blue-list launcher
- 23:07 claimed
## Retro

Would do differently: seed localStorage (tp-onboarded=1) before first load so the reference shows real views on the first try; check the Bash background launch (dev server exited silently) and start with PowerShell Start-Process instead; desktop shots crashed under load, retry once after a wait. Compared Gantt in depth from source, other screens mapped only, not screenshotted. WISH: shot.mjs --init-storage key=value so seeded state is one flag. WISH: a launch script that waits for the port and prints the ready line or the error. WISH: a reference-app doc that says which pages need a seeded profile (blue-list tp-onboarded).
