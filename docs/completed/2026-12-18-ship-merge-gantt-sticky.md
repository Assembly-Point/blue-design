---
id: 2026-12-18-ship-merge-gantt-sticky
kind: ship
app: gantt
title: merge gantt-sticky
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-42
created: 2026-12-18T04:05:58.989Z
claimed: 2026-12-18T04:06:26.479Z
heartbeat: 2026-12-18T04:24:12.829Z
deadline: 2026-12-18T04:26:26.479Z
pr: 
completed: 2026-12-18T04:43:35.380Z
---

PR https://github.com/Assembly-Point/apds/pull/160, branch agent/gantt-sticky, worktree C:\Users\demersa\Documents\GitHub\apds-gantt-sticky

## Log

## Retro

Merged PR 160 squash (Gantt ruler pin, Up/Down focus). Fixes: plain wheel no longer zooms or preventDefaults (ctrl+wheel only), test added. Demo: main rewrote the demo, so the Gantt now lives on /design/app/kitchen (Schedule, 13 tasks + 3 headers): pin proven on 390 mobile (rows overflow), focus ring visible light and dark at 1280. Desktop 1280x900 does not overflow with 16 rows, so the pin was not shown there. CI: pull_request checks did not start after pushes, used workflow_dispatch. Deploy: merge run cancelled by newer main push, then a failure in apps/site/src/docTopics.test.ts (1 test timeout, not this change); rerun of newer main deploy succeeded. Live: /design/app/kitchen 200. WISH: pull_request CI not triggered on force-push; Deploy test timeouts flake under load.
