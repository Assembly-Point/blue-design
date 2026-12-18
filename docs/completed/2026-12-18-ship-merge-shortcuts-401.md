---
id: 2026-12-18-ship-merge-shortcuts-401
kind: ship
app: site-api
title: merge shortcuts-401
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-17
created: 2026-12-18T01:40:19.388Z
claimed: 2026-12-18T01:41:13.092Z
heartbeat: 2026-12-18T01:42:45.474Z
deadline: 2026-12-18T02:01:13.092Z
pr: 
completed: 2026-12-18T01:47:45.237Z
---

PR https://github.com/Assembly-Point/apds/pull/85, branch agent/shortcuts-401, worktree C:\Users\demersa\Documents\GitHub\apds-impl-40-shortcuts-401. After deploy re-run the net401 check live on /design/ and /design/demo/data as signed-out (script: scratchpad net401-impl40.mjs pattern, or apds-parity tmp/net401.mjs).

## Log

## Retro

CI 2m0s (rerun, no auto-trigger on force-push; check job green). Merged at 01:42:37Z by someone else (squash 5cdcdd7, old head 572349d, fix included). Deploy success 01:42:40Z. Live net401 on /design/, /demo/data/, /demo/graph/: 0 responses >=400. Worktree path was apds-impl-40-shortcuts-401 not apds-shortcuts-401. Slowed: taskq beat needs positional id; expand-ref dedup hid shipper.md. WISH: CI auto-trigger on force-push; net401 prints build version.
