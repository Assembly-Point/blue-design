---
id: 2026-12-18-ship-merge-graph-bottom-dock
kind: ship
app: node-editor
title: merge graph-bottom-dock
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: orch
created: 2026-12-18T05:10:47.155Z
claimed: 2026-12-18T05:55:32.236Z
heartbeat: 2026-12-18T05:55:32.236Z
deadline: 2026-12-18T06:15:32.236Z
pr: 176
completed: 2026-12-18T05:55:32.572Z
---

PR https://github.com/Assembly-Point/apds/pull/176, branch agent/graph-dock, worktree C:\Users\demersa\Documents\GitHub\apds-graph-dock. Route /design/app/irrigation. Proof in worktree tmp/dock-*.png. Not done: phone bottom-sheet collapse; problems click not screen-proven.

## Log

- 05:20 released (attempt 1): CI check red: icon-less Button in packages/charts/src/NodeEditorPanel.tsx reported by CI only (not reproducible locally, file has no Button). Height fix pushed (47149dcf, a4f59ab7 with changelog fmt). Not merged. Problems click does not select node (verified 1280x900). Filed implement task.
- 05:19 CI check step flags icon-less Button in NodeEditorPanel (not reproducible locally); rerun
- 05:17 pushed 47149dcf; checks local green; waiting CI
- 05:12 read dock code; fixing height double-subtract in GraphDemo
## Retro

duplicate of ship-merge-graph-dock-pr-176 (same PR 176)
