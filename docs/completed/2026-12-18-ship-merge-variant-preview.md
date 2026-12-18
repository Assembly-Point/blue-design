---
id: 2026-12-18-ship-merge-variant-preview
kind: ship
app: variant-preview
title: merge variant-preview
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: ship-38
created: 2026-12-18T03:32:13.961Z
claimed: 2026-12-18T03:47:45.258Z
heartbeat: 2026-12-18T03:48:12.333Z
deadline: 2026-12-18T04:07:45.258Z
pr: https://github.com/Assembly-Point/apds/pull/148
completed: 2026-12-18T03:56:01.447Z
---

PR https://github.com/Assembly-Point/apds/pull/148, branch agent/variant-preview, worktree C:\Users\demersa\Documents\GitHub\apds-variant-preview

## Log

- 03:48 rebased on origin/main acc605f7, pushed
- 03:41 released (attempt 1): main red: packages/commands coverage functions 52.75% < 53% (run 50218324813 on 5b989c59, also on PR 148 run 50218730321). PR 148 at 8f882e24 is otherwise green (lint, typecheck, check, layers, build, routes 200). Retry after main is green.
## Retro

Merged #148 as 8468b200 at 03:50:48Z. Rebased on acc605f7 (force-with-lease). Checks green in 1m45s. gh pr merge --delete-branch failed locally (main checked out in apds-fr3); remote merge fine, remote branch deleted by hand. Deploy for 8468b200 was cancelled by superseding merge 86c5b7d9; that run (50220300677) succeeded. WISH: gh pr merge should skip local checkout when main is in another worktree.
