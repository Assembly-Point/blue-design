---
id: 2026-12-17-scout-vvd-small-apps-vs-blue-design
kind: scout
app: vvd-misc
title: vvd-* small apps vs Blue Design
priority: 3
budget_min: 40
attempts: 0
status: completed
agent: scout-14
created: 2026-12-17T23:07:00.654Z
claimed: 2026-12-18T00:13:11.813Z
heartbeat: 2026-12-18T00:15:06.310Z
deadline: 2026-12-18T00:53:11.813Z
pr: 
completed: 2026-12-18T00:15:10.931Z
---

Reference: vvd-calendrier, vvd-smart-dashboard, vvd-notes, vvd-outlook, vvd-press-review, vvd-social-planner. Pick the two with the richest UI, compare calendar, dashboard and planner components with Blue Design.

## Log

- 00:15 comparison written; filing 4 implement tasks
- 00:14 calendrier gantt/calendar read; checking dashboard and screenshots
- 00:13 launcher lacks vvd apps; comparing from source + live pages
- 00:13 read vvd-calendrier and vvd-smart-dashboard READMEs
## Retro

Would do differently: check launch-app.mjs support before planning launches (vvd apps not in its list, cost 2 calls); compare from source first, screenshot only the live reference. Dashboard was only read from README and file list, so its rows are provisional. Retro: WISH: launch-app.mjs entries for vvd-calendrier (start-calendar.bat, port) and vvd-smart-dashboard (web npm run dev). WISH: shot.mjs --wait-text used to avoid the 401 console noise on Blue Design pages.
