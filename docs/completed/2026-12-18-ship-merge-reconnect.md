---
id: 2026-12-18-ship-merge-reconnect
kind: ship
app: phototech-live
title: merge reconnect
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-70
created: 2026-12-18T06:37:29.611Z
claimed: 2026-12-18T06:38:07.038Z
heartbeat: 2026-12-18T06:38:07.038Z
deadline: 2026-12-18T06:58:07.038Z
pr: 
completed: 2026-12-18T06:54:58.951Z
---

PR https://github.com/Assembly-Point/apds/pull/202, branch agent/reconnect, worktree C:\Users\demersa\Documents\GitHub\apds-reconnect. Proof: /design/demo/variant/reconnect-dialog/ (1280 and 390, light and dark, fr at 390).

## Log

## Retro

PR 202 merged (squash) after CI green (2m36s); visual proof 1280/390 light/dark + FR 390 looked at; no code fixes needed. Deploy run 50242359477 still queued at 06:55 (queued since 06:44 push), not live-verified. WISH: queue Deploy runs with concurrency so they do not sit queued 10+ min; WISH: shot.mjs 404 noise (4-12 per page, baseline on /design/ too).
