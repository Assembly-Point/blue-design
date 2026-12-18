---
id: 2026-12-18-implement-node-editor-at-390-px-compact-icon-only-toolbar-
kind: implement
app: node-editor
title: Node editor at 390 px: compact icon-only toolbar and workflow bar, canvas above the fold
priority: 1
budget_min: 35
attempts: 0
status: completed
agent: impl-36
created: 2026-12-18T01:17:11.420Z
claimed: 2026-12-18T01:17:36.306Z
heartbeat: 2026-12-18T01:23:39.735Z
deadline: 2026-12-18T01:52:36.306Z
pr: https://github.com/Assembly-Point/apds/pull/82
completed: 2026-12-18T01:25:36.073Z
---

Live /design/demo/graph at 390x800 (tmp/parity/live-graph-390.png in apds-parity): the workflow bar takes 2 rows, the toolbar 3 rows of labelled buttons and the hint line, so the canvas starts below the fold and shows no nodes. Fix: below 640 px the toolbar is ONE horizontally scrollable row of icon-only buttons (aria-label and title keep the text), the workflow bar is one row (name select + overflow menu for rename, delete, export, import), the shortcut hint hides on touch, and the canvas fills the remaining viewport (min 60 percent) with nodes visible at fit. Related pending task: node-graph-phone-canvas-renders-empty-at-390px (same page, canvas draws no nodes): coordinate by reading it; if that one is claimed by someone else rebase on it. Acceptance: shot.mjs 390x800 light and dark shows toolbar one row and at least 6 node titles readable above the fold; 1280 layout unchanged.

## Log

- 01:23 added charts @source (sm: classes were not generated), rebuilding
- 01:22 edits done (NodeToolbar, NodeEditor hint); building + shots
- 01:20 npm ci done, read NodeToolbar/GraphDemo/fitView; reproducing 390 build
- 01:17 worktree ready, reading files
## Retro

Would have checked the Tailwind @source list first: the sm: classes silently did nothing. WISH: a check that each package with Tailwind classes is in @source (check.mjs). Also the local shot server printed another port than -l; read the log before curl.
