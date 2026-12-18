---
id: 2026-12-18-scout-node-rescout-4-auto-subs-node-workflow-editor-vs
kind: scout
app: node-editor
title: node-rescout-4: Auto Subs node/workflow editor vs APDS node graph (/design/app/irrigation)
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-22
created: 2026-12-18T05:41:26.967Z
claimed: 2026-12-18T05:46:38.303Z
heartbeat: 2026-12-18T05:46:38.303Z
deadline: 2026-12-18T06:26:38.303Z
pr: 
completed: 2026-12-18T05:55:43.808Z
---

Auto Subs node/workflow editor vs APDS node graph (/design/app/irrigation). Re-scout round 4 (2026-12-18). Many PRs merged since round 3 (Gantt: ruler, occupancy, sections, sort/filter, stages+legend, sticky ruler, group fold; node graph: Tidy graph, bottom dock, stress sample; viewer: detection boxes, toolbar; table: facets, chips, view tabs, pinned column; inspector sections; colour picker; chess move list; footer job pill). APDS demos now live under /design/app/<name> (Bleuet farm pages: kitchen = Gantt and tables, irrigation = node graph, grading/photos = viewer, chess, operations) and every variant at /design/demo/variant/<id>/ (index /design/demo/variants/). Use shot.mjs (--lang fr, --scroll-to, --el) on the LIVE site https://alderoberge.com/design/... and the reference app (launch via scripts/launch-app.mjs, read-only). Compare side by side at 1280 and 390, light and dark, KEYBOARD, hover/focus states, empty/loading/error states. Verdict per component: replace now / almost (list gaps) / not yet. File one implement task per concrete gap (taskq new --kind implement --app <x> --priority 1-3, with route, evidence PNG path and acceptance), no duplicates of pending tasks (taskq list pending first). Write docs/comparisons/<name>-rescout-4.md with PNG paths.

## Log

## Retro

Do less live probing; Browser pane timed out. Shot-based checks worked. WISH: shot.mjs print eval output. WISH: APPS.md Studio entry + onboarding keys. WISH: launch-app prints per-app sub-routes.
