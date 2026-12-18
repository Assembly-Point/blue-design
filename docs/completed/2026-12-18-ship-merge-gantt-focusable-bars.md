---
id: 2026-12-18-ship-merge-gantt-focusable-bars
kind: ship
app: gantt
title: merge gantt-focusable-bars
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-7
created: 2026-12-18T00:30:06.969Z
claimed: 2026-12-18T00:33:24.409Z
heartbeat: 2026-12-18T00:33:44.653Z
deadline: 2026-12-18T00:53:24.409Z
pr: https://github.com/Assembly-Point/apds/pull/65
completed: 2026-12-18T00:37:44.398Z
---

PR https://github.com/Assembly-Point/apds/pull/65, branch agent/gantt-focusable-bars, worktree C:\Users\demersa\Documents\GitHub\blue-design-gantt-focusable-bars. Route to view: /design/demo/data/ (Timeline). Screenshots in tmp/ of that worktree.

## Log

- 00:33 rebased, pushed, CI triggered
## Retro

Rebased 1 behind, pushed, CI 1m54s green, squash-merged 00:36:10, deploy success, live 00:37:34 (~90s merge to live). Route /design/demo/data/ screenshot tmp/ship-7-gantt.png looks right (timeline, queue). Biome 1 warning (noNonNullAssertion in Gantt.test.tsx:22) did not block CI; fix in a follow-up. Console 401 on load again (same as before). WISH: auto-trigger CI after force-push when gh run list is empty, in one script.
