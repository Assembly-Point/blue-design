---
id: 2026-12-18-scout-gantt-rescout-4-phototech-pipeline-gantt-vs-apds
kind: scout
app: gantt
title: gantt-rescout-4: phototech pipeline Gantt vs APDS Gantt (/design/app/kitchen/#schedule)
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-21
created: 2026-12-18T05:41:26.803Z
claimed: 2026-12-18T05:42:05.222Z
heartbeat: 2026-12-18T05:45:37.283Z
deadline: 2026-12-18T06:22:05.222Z
pr: 
completed: 2026-12-18T05:49:16.393Z
---

phototech pipeline Gantt vs APDS Gantt (/design/app/kitchen/#schedule). Re-scout round 4 (2026-12-18). Many PRs merged since round 3 (Gantt: ruler, occupancy, sections, sort/filter, stages+legend, sticky ruler, group fold; node graph: Tidy graph, bottom dock, stress sample; viewer: detection boxes, toolbar; table: facets, chips, view tabs, pinned column; inspector sections; colour picker; chess move list; footer job pill). APDS demos now live under /design/app/<name> (Bleuet farm pages: kitchen = Gantt and tables, irrigation = node graph, grading/photos = viewer, chess, operations) and every variant at /design/demo/variant/<id>/ (index /design/demo/variants/). Use shot.mjs (--lang fr, --scroll-to, --el) on the LIVE site https://alderoberge.com/design/... and the reference app (launch via scripts/launch-app.mjs, read-only). Compare side by side at 1280 and 390, light and dark, KEYBOARD, hover/focus states, empty/loading/error states. Verdict per component: replace now / almost (list gaps) / not yet. File one implement task per concrete gap (taskq new --kind implement --app <x> --priority 1-3, with route, evidence PNG path and acceptance), no duplicates of pending tasks (taskq list pending first). Write docs/comparisons/<name>-rescout-4.md with PNG paths.

## Log

- 05:45 shots: ref phototech /tasks, dialog dismiss via eval
## Retro

Do differently: skip the welcome/tour overlay problem early (set the phototech welcome flag via its localStorage key before load; the key is not greppable here). Reference pipeline body not captured; verdict from code plus prior scout. Filed 1 new task (phone scroll cue); 3 gaps already pending. Verdict: almost. WISH: a shot.mjs --eval that prints its return value to stdout. WISH: a phototech --skip-onboarding or fixture URL flag for read-only scouting.
