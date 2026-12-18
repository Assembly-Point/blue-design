---
id: 2026-12-18-scout-bluelist-rescout-4-blue-list-task-views-kanban-l
kind: scout
app: blue-list
title: bluelist-rescout-4: Blue List task views (kanban, list, calendar) vs APDS kanban/calendar/table
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-24
created: 2026-12-18T05:41:27.314Z
claimed: 2026-12-18T06:19:52.798Z
heartbeat: 2026-12-18T06:24:36.662Z
deadline: 2026-12-18T06:59:52.798Z
pr: 
completed: 2026-12-18T06:25:03.458Z
---

Blue List task views (kanban, list, calendar) vs APDS kanban/calendar/table. Re-scout round 4 (2026-12-18). Many PRs merged since round 3 (Gantt: ruler, occupancy, sections, sort/filter, stages+legend, sticky ruler, group fold; node graph: Tidy graph, bottom dock, stress sample; viewer: detection boxes, toolbar; table: facets, chips, view tabs, pinned column; inspector sections; colour picker; chess move list; footer job pill). APDS demos now live under /design/app/<name> (Bleuet farm pages: kitchen = Gantt and tables, irrigation = node graph, grading/photos = viewer, chess, operations) and every variant at /design/demo/variant/<id>/ (index /design/demo/variants/). Use shot.mjs (--lang fr, --scroll-to, --el) on the LIVE site https://alderoberge.com/design/... and the reference app (launch via scripts/launch-app.mjs, read-only). Compare side by side at 1280 and 390, light and dark, KEYBOARD, hover/focus states, empty/loading/error states. Verdict per component: replace now / almost (list gaps) / not yet. File one implement task per concrete gap (taskq new --kind implement --app <x> --priority 1-3, with route, evidence PNG path and acceptance), no duplicates of pending tasks (taskq list pending first). Write docs/comparisons/<name>-rescout-4.md with PNG paths.

## Log

- 06:24 filed 3 tasks, stopping server
- 06:23 shots done kanban/table/calendar, source read; next: ref table/calendar source, tasks, doc
- 06:20 launched blue-list 8443
## Retro

Did: shots of kanban, table, calendar (1280/390/dark) for Blue Design and the signed-out reference, source reads for keyboard, drag and context menus; filed 3 implement tasks. Would do differently: check the reference demo build (esbuild missing) before spending time on shells; screenshot the chess farm page once it is clearer what the reference has. WISH: a documented way to build Blue List dist/demo without npm install. WISH: variant id list as plain text or JSON on /design/demo/variants/.
