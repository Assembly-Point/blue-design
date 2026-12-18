---
id: 2026-12-18-implement-gantt-phone-layout-stack-labels-scroll-cue-at-39
kind: implement
app: gantt
title: Gantt phone layout: stack labels, scroll cue at 390 px
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-29
created: 2026-12-18T00:38:15.275Z
claimed: 2026-12-18T00:48:19.114Z
heartbeat: 2026-12-18T00:55:06.680Z
deadline: 2026-12-18T01:18:19.114Z
pr: https://github.com/Assembly-Point/apds/pull/75
completed: 2026-12-18T00:55:56.414Z
---

# Gantt phone layout (390 px)

Gap: at 390 px the Blue Design Gantt (`packages/data/src/Gantt.tsx`, LABEL_W 180, fixed dayWidth 24) crops the timeline with no scroll cue, and the ruler and bars run past the edge. Live: https://alderoberge.com/design/demo/data at 390 wide. Screenshot: docs/comparisons/gantt-rescout.md (blue-design-390-light.png).

Change ONLY packages/data/src/Gantt.tsx (+ gantt-model.ts if needed):
- below 600 px: each task row stacks its title above its bar (row height 44 px, touch-friendly), so no horizontal scroll is needed for the label.
- at 600 px and up: unchanged sticky label column.
- add a visible scroll cue (edge fade) when the timeline overflows horizontally.

Reference to port from: none direct; the stacked idea matches vvd-photo-metadata .pipeline-row (style.css ~6300).

Acceptance:
- a unit test in packages/data (use a width prop or matchMedia mock) that asserts the title is rendered before the bar in the DOM for the narrow layout, and the label column is sticky for the wide layout. No text-only tests.
- screenshot of https://alderoberge.com/design/demo/data at 390 wide shows bars inside the viewport (store in tmp/).
- biome check on touched files; no em dashes; French strings via the catalog.

## Log

- 00:55 visual fixed (touch min-height), tests+tsc rerun, bookkeeping
- 00:54 fixed touch min-height 44 covering bars (min-h-0); reshooting
- 00:52 build ok, screenshots taken on :5301
- 00:51 tests 10 pass, biome/check/tsc run
- 00:50 Gantt.tsx narrow stack + fade cue, tests written
- 00:48 npm ci started, read Gantt + tests
- 00:48 worktree made, npm ci started
## Retro

Would probe computed styles before the first screenshot: the unlayered touch rule (min-height 44 on buttons) silently beat min-h-0 and hid the bars. WISH: a check script that reports computed heights of Gantt rows at 390 px, and a shot.mjs flag that dumps element boxes as JSON.
