---
id: 2026-12-18-ship-merge-queue-view
kind: ship
app: data
title: merge queue-view
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-4
created: 2026-12-18T00:02:51.106Z
claimed: 2026-12-18T00:08:58.267Z
heartbeat: 2026-12-18T00:13:42.523Z
deadline: 2026-12-18T00:28:58.267Z
pr: https://github.com/Assembly-Point/apds/pull/55
completed: 2026-12-18T00:17:43.660Z
---

PR https://github.com/Assembly-Point/apds/pull/55, branch agent/queue-view, worktree C:\Users\demersa\Documents\GitHub\blue-design-queue-view. Visual proof: demo route /design/demo/data (Queue section, empty, loading, error).

## Log

- 00:13 i18n key fix pushed, watch CI
- 00:09 rebased and pushed, watching CI
- 00:09 PR55 start
## Retro

Live: PR55 squash-merged 00:16:03Z, Deploy success 00:17:23Z (~80s merge to live). CI failed on i18n key shape (Data.Queue.Status.done lowercase): renamed to PascalCase and typed the key map against DataMsgKey (tsc caught it, typecheck is not in CI). Took 2 CI cycles. WISH: run npm run typecheck in ship step before push; i18n key rule failure message should print the expected rename.
