---
id: 2026-12-18-implement-node-editor-at-390-toolbar-overflows-undo-redo-c
kind: implement
app: node-editor
title: Node editor at 390: toolbar overflows, Undo/Redo cut off and workflow name truncated
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-98
created: 2026-12-18T05:56:17.552Z
claimed: 2026-12-18T06:04:02.570Z
heartbeat: 2026-12-18T06:09:33.759Z
deadline: 2026-12-18T06:34:02.570Z
pr: https://github.com/Assembly-Point/apds/pull/195
completed: 2026-12-18T06:11:00.771Z
---

From scout-22 (docs/comparisons/node-rescout-4.md, tmp/scout22/live-phone.png): on the live /design/app/irrigation/ at 390x800 the editor toolbar overflows sideways, Undo and Redo are cut off, and the workflow name is truncated. PR #82 and #88 fixed earlier versions, the later File/Edit menus and Tidy graph button may have regressed it. Rebase on origin/main and verify on your fresh build first (the live site lags). Fix: toolbar wraps or collapses secondary actions into a KebabMenu so every action incl. Undo/Redo is reachable at 390 with 44 px targets and no horizontal scroll (measure scrollWidth <= clientWidth via shot.mjs --eval), workflow name wraps or truncates with a title tooltip (rule: text wraps, never crops: prefer wrapping to 2 lines). Also add visible run-state feedback if cheap (a status chip in the toolbar: idle / running / error with icon), otherwise file it as its own task. Proof: shot.mjs at /design/app/irrigation/ 390x800 and 1280x900, light and dark, --lang fr once; LOOK at every PNG. Vitest outcome tests for any logic.

## Log

## Retro

Would have checked the proof helper for a wait-for-selector flag first (eval ran before React mounted, cost two retries). Wrapping was simpler than KebabMenu and kept every action visible. WISH: shot.mjs --wait-selector; a doc line that the build must be served with serve-dist for /design/app routes. Not done: FR select and name input still truncate long names; run-state chip not added (filed as follow-up).
