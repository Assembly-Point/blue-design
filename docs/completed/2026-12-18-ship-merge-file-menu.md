---
id: 2026-12-18-ship-merge-file-menu
kind: ship
app: node-editor
title: merge file-menu
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: impl-47
created: 2026-12-18T01:50:38.414Z
claimed: 2026-12-18T01:55:33.942Z
heartbeat: 2026-12-18T02:00:39.103Z
deadline: 2026-12-18T02:15:33.942Z
pr: https://github.com/Assembly-Point/apds/pull/88
completed: 2026-12-18T02:05:48.623Z
---

PR https://github.com/Assembly-Point/apds/pull/88, branch agent/file-menu, worktree C:\Users\demersa\Documents\GitHub\apds-file-menu

## Log

- 02:00 proof OK at 390 and 1280; PR 88 CONFLICTING, resolving
- 01:58 pushed
- 01:57 toolbar
- 01:55 released (attempt 1): Visual proof FAILED at 390px (agent/file-menu, ad96218). Lint, tsc, vitest, check, check-layers green after biome and token fix. At 390 closed the toolbar is 2 rows: NodeFileMenu (File/Edit) is its own flex-wrap block above NodeToolbar (run/undo/fit/zoom, flex-nowrap overflow-x-auto). Fix: pass the File/Edit triggers into NodeToolbar's row via a leading prop; keep the confirm/error panel below. Shots: apds-file-menu/tmp/branch-390-closed.png, file-menu-390-L.png. Menu itself fits at 390. PR 88 left OPEN, not merged, branch not deployed.
- 01:52 biome fixed (CHANGELOG, NodeMenuDropdown), pushed; running vitest+check
## Retro

Fix:
