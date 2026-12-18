---
id: 2026-12-17-scout-storage-vs-blue-design
kind: scout
app: storage
title: Storage vs Blue Design
priority: 2
budget_min: 40
attempts: 0
status: completed
agent: scout-8
created: 2026-12-17T23:07:00.143Z
claimed: 2026-12-17T23:24:39.758Z
heartbeat: 2026-12-17T23:27:13.933Z
deadline: 2026-12-18T00:04:39.758Z
pr: 
completed: 2026-12-17T23:27:14.260Z
---

Reference: storage (launch.bat, 8731). Inventory tables, labels, print agent UI. Compare with Blue Design.

## Log

- 23:27 comparison + 3 tasks filed
- 23:26 Blue Design demo shots done, writing comparison
- 23:26 storage at /storage/ shots ok
- 23:25 ref home 1280/390/dark shot
- 23:25 storage launch attempted
## Retro

Would do differently: confirm the reference is reachable before launching (Storage needs Google sign-in; I only saw the logged-out screen). Ask the orchestrator for a test account or seed data for storage. Would also scout the DataTable demo directly instead of clicking the demo page.
WISH: a seeded, read-only reference profile for apps behind sign-in (storage, blue-list) so scouts can see the logged-in screens.
WISH: a shot.mjs flag to wait for a selector (e.g. --wait-for text) instead of fixed waits.
