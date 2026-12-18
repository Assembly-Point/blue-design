---
id: 2026-12-17-scout-gantt-phototech-vs-blue-design
kind: scout
app: gantt
title: Gantt: phototech vs Blue Design
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-5
created: 2026-12-17T23:06:59.179Z
claimed: 2026-12-17T23:07:32.595Z
heartbeat: 2026-12-17T23:10:16.719Z
deadline: 2026-12-17T23:47:32.595Z
pr: 
completed: 2026-12-17T23:10:24.864Z
---

Reference: vvd-photo-metadata Gantt (find it: grep -ril gantt src/vvd_photo/web/static). Blue Design: packages/data/src/Gantt.tsx, gantt-model.ts, demo apps/site/src/demo/DataDemo.tsx. Compare zoom, drag/resize bars, dependencies, groups, today line, milestones, keyboard, touch, large data, themes.

## Log

- 23:10 5 implement tasks filed; writing retro
- 23:09 Blue Design shots taken (demo gallery + data route); phototech port 7777 not yet up
- 23:08 read phototech live pipeline gantt (app.js 5698) + Blue Design Gantt.tsx/gantt-model.ts; launched phototech launch.bat; shooting Blue Design demo
- 23:07 started: locating reference gantt
## Retro

Would do differently: start the reference app first and in the foreground (Bash run_in_background) and check its port every minute, instead of Start-Process minimized; I lost about 10 minutes waiting on port 7777 and never got a live reference screenshot, so the reference side is code-only. Also confirm the reference's real planning view before scouting: the phototech Gantt is a live pipeline monitor, not a task planner. Filed 5 gantt implement tasks; zoom and segments were filed on a retry after a transient git spawn error. WISH: launch-app.mjs <name> that starts a reference app, waits for its port (up to 120 s), prints the error log tail if it does not come up, and exits non-zero. WISH: taskq new retries git rev-parse on transient spawn errors (UNKNOWN).
