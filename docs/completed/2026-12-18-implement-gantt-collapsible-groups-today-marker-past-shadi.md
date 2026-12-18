---
id: 2026-12-18-implement-gantt-collapsible-groups-today-marker-past-shadi
kind: implement
app: data
title: Gantt collapsible groups, today marker, past shading
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-92
created: 2026-12-18T00:15:06.829Z
claimed: 2026-12-18T05:30:32.746Z
heartbeat: 2026-12-18T05:35:36.202Z
deadline: 2026-12-18T06:00:32.746Z
pr: https://github.com/Assembly-Point/apds/pull/183
completed: 2026-12-18T05:36:37.562Z
---

Goal: APDS Gantt shows parent tasks with collapsible child rows, a today marker, and past or today shading, as the vvd-calendrier Gantt does.

Port from (read-only): C:\Users\demersa\Documents\GitHub\vvd-calendrier\public\calendar.js
- gantt(): today cell aria-current (line ~753), past and today shade classes (lines ~768-770).
- Parent row toggle with aria-expanded and hidden child rows (lines ~801-807, class gantt-child).
- jumpToToday is used by the middle-click handler (line ~733).

Change in APDS:
- packages/data/src/gantt-model.ts: add an optional parentId on tasks and a pure function that returns visible rows given the collapsed set. Tests in gantt-model.test.ts (collapse hides children, nested children, unknown parent ignored).
- packages/data/src/Gantt.tsx: parent row with a disclosure button (aria-expanded, icon plus aria-label from t()). Today column gets aria-current="date" and a subtle shade; past days get a second shade. Colour change only on hover, no size change.
- Keep the existing props working: tasks without parentId render as before.
- fr and en strings in the message files.

Acceptance:
1. npx vitest run packages/data/src/gantt-model.test.ts passes with the new cases.
2. Playwright or DOM test: clicking a parent toggles aria-expanded and hides its children (assert row count), not copy text.
3. Screenshot of the Gantt demo route at 390 and 1280 px, light and dark, with one group collapsed. Save in tmp/parity/<task-id>/.
4. Biome check on changed files.

## Log

## Retro

Most of the task already existed on main (sections fold, today line, ruler); check main's files before claiming. Persisting fold in the URL was the real gap. Parent-task collapse still missing. WISH: taskq could list what a task body asks against main automatically.
