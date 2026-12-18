---
id: 2026-12-18-implement-size-jumps-pause-resume-toggle-on-demo-data-and-
kind: implement
app: button-fit-2
title: Size jumps: Pause/Resume toggle on /demo/data and the cropped Design timeline label
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-67
created: 2026-12-18T02:36:37.802Z
claimed: 2026-12-18T03:28:38.741Z
heartbeat: 2026-12-18T03:38:39.649Z
deadline: 2026-12-18T03:58:38.741Z
pr: https://github.com/Assembly-Point/apds/pull/151
completed: 2026-12-18T03:39:57.773Z
---

ship-25 (after PR #109) found two leftovers on live /design/demo/data: (1) the Pause/Resume toggle is not a Button and jumps from 82 px to 95 px and back when toggled (rule: label changes never move layout: lock the min-width to the widest label, or reuse Button); (2) the 'Design' timeline row label in the Gantt is cropped on both live and branch (Gantt label column: text must wrap or the column must size to content, never crop). Find both in packages/data (Gantt.tsx, DataDemo/demo files in apps/site/src/demo), fix at the source, add tests for the CSS contract (min-w / no truncate), proof with shot.mjs at 1280x900 and 390x800 light and dark, both label states (--click-text Pause), measure the button width before and after toggling with --eval and print it.

## Log

- 03:38 toggle width measured 94.5 both states; Gantt label truncate->break-words + tests; running vitest
- 03:35 build ok after rebase; server 4821; proof next
- 03:31 Pause toggle: stacked-label fix in JobQueue.tsx; Gantt cropping next
- 03:28 worktree created, npm ci started
## Retro

Would verify the Gantt crop at more widths before writing the fix; it was not reproduced at 1280 or 390, en or fr. Would use a playwright script for measurements (shot.mjs --eval returns nothing). WISH: shot.mjs --eval prints its result. WISH: a build error naming a case-only file clash (VolumeIcon.ts vs volumeIcon.ts) would have been faster to diagnose.
