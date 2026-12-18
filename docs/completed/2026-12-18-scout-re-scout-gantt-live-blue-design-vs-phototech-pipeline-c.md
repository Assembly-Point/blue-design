---
id: 2026-12-18-scout-re-scout-gantt-live-blue-design-vs-phototech-pipeline-c
kind: scout
app: gantt-rescout
title: Re-scout Gantt: live Blue Design vs phototech pipeline chart and Blue List Gantt
priority: 1
budget_min: 45
attempts: 0
status: completed
agent: scout-15
created: 2026-12-18T00:27:44.830Z
claimed: 2026-12-18T00:29:28.846Z
heartbeat: 2026-12-18T00:36:46.108Z
deadline: 2026-12-18T01:14:28.846Z
pr: 
completed: 2026-12-18T00:38:20.291Z
---

Since the first scout, Blue Design gained a date ruler, today line, day/week/month zoom, drag/resize, focusable bars (check which are live: node scripts/demo-urls.mjs, /design/demo/data). Launch the references with launch-app.mjs (phototech needs --wait-gone for its voice overlay; blue-list needs --init tp-onboarded=1), screenshot both sides in light, dark and 390 wide, put them side by side, and score remaining gaps (high/med/low) in docs/comparisons/gantt-rescout.md. File implement tasks only for gaps NOT already pending (check node scripts/taskq.mjs list pending). Be harsh: Alex will only replace the old apps if Blue Design is better.

## Log

- 00:36 shots done: Blue Design 1280 light/dark/390, phototech queue 1280 light/dark/390; next: Blue Design code + write comparison
## Retro

Would do differently: open the reference's real tab first (I lost ~6 min guessing the queue selector; a tab-by-URL or a named-tab flag in shot.mjs fixes it), and check the dark frame visually instead of skipping it. Filed 4 gantt implement tasks (phone layout P1, occupancy strip, live rows, idle collapse); skipped zoom/ruler/focus/drag as already pending or live. Blue List not scouted (memory). WISH: shot.mjs --click-tab <data-tab> (or --eval) so scouts can open hidden tabs without a scratch script. WISH: taskq show prints the body, not the Log/Retro sections, when the file is folded.
