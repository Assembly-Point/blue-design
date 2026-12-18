---
id: 2026-12-18-ship-merge-gantt-zoom-pan
kind: ship
app: data
title: merge gantt-zoom-pan
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-8
created: 2026-12-18T00:32:38.268Z
claimed: 2026-12-18T00:43:13.082Z
heartbeat: 2026-12-18T00:44:16.788Z
deadline: 2026-12-18T01:03:13.082Z
pr: https://github.com/Assembly-Point/apds/pull/66
completed: 2026-12-18T00:47:34.106Z
---

PR https://github.com/Assembly-Point/apds/pull/66, branch agent/gantt-zoom-pan, worktree C:\Users\demersa\Documents\GitHub\blue-design-gantt-zoom-pan. Visual route: /design/demo/data/ (screenshots in tmp/parity/2026-12-18-implement-gantt-zoom-pinch-and-drag-pan-like-vvd-calendrie/).

## Log

- 00:44 rebased
## Retro

Merged PR 66 squash at 00:45:54Z. Deploy green in 1m15s. PR 65 was already merged, so rebase only. Gantt.tsx conflict in 2 blocks: kept main's barDates/barLabel plus branch's atMax/atFit, and the pan handlers plus main's onBarKey HTMLElement type. Data tests 116 green, check.mjs green, CI green on first run. Screenshot tmp/ship-8-pr66-gantt.png looks right (zoom controls, bars, queue). Worktree folder blue-design-gantt-zoom-pan not removed: git worktree remove refused (likely untracked node_modules); not forced.
WISH: a worktree-remove helper that lists untracked files and removes node_modules first.
WISH: taskq done takes the retro from a file, so PowerShell quoting cannot truncate it.
