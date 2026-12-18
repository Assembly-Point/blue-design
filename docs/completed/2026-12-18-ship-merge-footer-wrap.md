---
id: 2026-12-18-ship-merge-footer-wrap
kind: ship
app: shell
title: merge-footer-wrap
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-60
created: 2026-12-18T05:54:44.184Z
claimed: 2026-12-18T05:55:41.092Z
heartbeat: 2026-12-18T05:55:41.092Z
deadline: 2026-12-18T06:15:41.092Z
pr: 
completed: 2026-12-18T06:06:02.825Z
---

PR

## Log

## Retro

merged PR 188 (squash 43e05e36 incl. NBSP fix); CI pass on manual workflow_dispatch (no auto CI run). Deploy 50236574409 failed: scripts/check-storage.test.ts 5s timeout in test:report (1759 other tests pass), not footer. WISH: CI should start on push to agent/* without manual dispatch.
