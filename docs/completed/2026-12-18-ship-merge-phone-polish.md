---
id: 2026-12-18-ship-merge-phone-polish
kind: ship
app: phone-polish
title: merge phone-polish
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-43
created: 2026-12-18T04:06:15.389Z
claimed: 2026-12-18T04:06:42.262Z
heartbeat: 2026-12-18T04:11:52.881Z
deadline: 2026-12-18T04:26:42.262Z
pr: 
completed: 2026-12-18T04:33:23.027Z
---

PR https://github.com/Assembly-Point/apds/pull/161, branch agent/phone-polish, worktree C:\Users\demersa\Documents\GitHub\apds-phone-polish

## Log

## Retro

Merged PR 161 as 37c2635f. Rebased twice (main moved; first conflict-free). Added 1 commit: biome blank line after changelog heading (CI lint red on it). CI via workflow_dispatch (no PR checks attached). Verified: build, check.mjs, check-layers, tsc, DataTable tests; visual 390 and 1280 light/dark: queue wraps, grouped table pins Task, Estimate scrolls, pinned cell opaque. Live: Deploy of 37c2635f cancelled (superseded by #163+); live CSS has auto-fit and break-words rules, /design/demo/data/ 200. 404s on /design/api/* only. Open: group header label ('To do 12') scrolls out of view sideways (not sticky), follow-up. WISH: gh pr merge should say when checks are not attached to PR. WISH: taskq beat needs id positional, not --id.
