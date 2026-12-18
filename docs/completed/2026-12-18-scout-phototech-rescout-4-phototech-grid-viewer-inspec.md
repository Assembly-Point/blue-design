---
id: 2026-12-18-scout-phototech-rescout-4-phototech-grid-viewer-inspec
kind: scout
app: phototech-grid
title: phototech-rescout-4: phototech grid/viewer/inspector/queue vs APDS card grid, viewer (/design/app/grading), inspector, queue
priority: 1
budget_min: 40
attempts: 0
status: completed
agent: scout-23
created: 2026-12-18T05:41:27.145Z
claimed: 2026-12-18T05:50:41.917Z
heartbeat: 2026-12-18T05:53:50.676Z
deadline: 2026-12-18T06:30:41.917Z
pr: 
completed: 2026-12-18T05:54:54.387Z
---

phototech grid/viewer/inspector/queue vs APDS card grid, viewer (/design/app/grading), inspector, queue. Re-scout round 4 (2026-12-18). Many PRs merged since round 3 (Gantt: ruler, occupancy, sections, sort/filter, stages+legend, sticky ruler, group fold; node graph: Tidy graph, bottom dock, stress sample; viewer: detection boxes, toolbar; table: facets, chips, view tabs, pinned column; inspector sections; colour picker; chess move list; footer job pill). APDS demos now live under /design/app/<name> (Bleuet farm pages: kitchen = Gantt and tables, irrigation = node graph, grading/photos = viewer, chess, operations) and every variant at /design/demo/variant/<id>/ (index /design/demo/variants/). Use shot.mjs (--lang fr, --scroll-to, --el) on the LIVE site https://alderoberge.com/design/... and the reference app (launch via scripts/launch-app.mjs, read-only). Compare side by side at 1280 and 390, light and dark, KEYBOARD, hover/focus states, empty/loading/error states. Verdict per component: replace now / almost (list gaps) / not yet. File one implement task per concrete gap (taskq new --kind implement --app <x> --priority 1-3, with route, evidence PNG path and acceptance), no duplicates of pending tasks (taskq list pending first). Write docs/comparisons/<name>-rescout-4.md with PNG paths.

## Log

- 05:53 ref home/gallery/tasks + APDS grading/photos/inspector/dark shot; next 390 + variants index + ref gallery selection
- 05:50 started: reading docs
## Retro

Did: recipe (voice overlay via data-vl=cancel eval), ref home/gallery/tasks/phone, APDS viewer/album/inspector 1280+dark+390, 3 implement tasks, comparison. Differently: find card link selector first (viewer never opened), capture phototech inspector and keyboard, and use a unique filename per phone shot (dedup hid a 390 image). WISH: shot.mjs --click-link-index or --open-first-card to open a grid item; WISH: a taskq check that flags duplicate pending titles automatically.
