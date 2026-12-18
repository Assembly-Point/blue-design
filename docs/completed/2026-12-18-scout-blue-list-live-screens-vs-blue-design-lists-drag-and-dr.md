---
id: 2026-12-18-scout-blue-list-live-screens-vs-blue-design-lists-drag-and-dr
kind: scout
app: blue-list-live
title: Blue List live screens vs Blue Design: lists, drag and drop, assistant, backup, automations, mobile
priority: 1
budget_min: 45
attempts: 0
status: completed
agent: scout-17
created: 2026-12-18T00:39:49.356Z
claimed: 2026-12-18T00:40:02.525Z
heartbeat: 2026-12-18T00:44:42.610Z
deadline: 2026-12-18T01:25:02.525Z
pr: 
completed: 2026-12-18T00:44:47.444Z
---

The first scout never got live Blue List screenshots (desktop shots crashed, onboarding gate). Launch it: node scripts/launch-app.mjs blue-list (https://localhost:8443). shot.mjs needs --init tp-onboarded=1 and the self-signed cert is already ignored. Read-only: never create, edit, delete or sync data (it may be the owner's real data; use screenshots and reading only, no typing). Take real ref screenshots of every screen reachable by navigation (lists, Gantt, assistant, backup, automations, settings) at 1280 and 390, light and dark if it has dark, then compare with the live Blue Design equivalents (node scripts/demo-urls.mjs; Systems demos, Gantt on /design/demo/data, Assistant, Save/Backup, Automations). Write docs/comparisons/blue-list-live.md with a gap table and file implement tasks for gaps not already pending (node scripts/taskq.mjs list pending). Be harsh: Blue List is one of the apps Blue Design must beat.

## Log

- 00:44 comparison written; 2 kanban tasks filed; stopping app
- 00:44 Blue Design shots done; writing comparison
- 00:42 ref shots home/gantt/kanban/table; demo/ 404; retrying demo/index.html
- 00:40 blue-list UP 8443; starting ref shots
## Retro

Would do differently: check the reference's demo build (dist/demo) and sign-in gate before shooting; I lost time on skeleton shots. Kanban gap was clear from code size alone; compare code size first next time. WISH: a reference-app doc saying how to get a populated view without signing in (demo build path, test account via env). WISH: taskq new should reject a title that repeats the kind (produced implement-implement ids).
