---
id: 2026-12-17-implement-gantt-focusable-bars-tooltip-select
kind: implement
app: gantt
title: Gantt: focusable bars, tooltip, select
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-19
created: 2026-12-17T23:10:16.393Z
claimed: 2026-12-18T00:19:53.207Z
heartbeat: 2026-12-18T00:20:57.105Z
deadline: 2026-12-18T00:49:53.207Z
pr: https://github.com/Assembly-Point/apds/pull/65
completed: 2026-12-18T00:30:09.930Z
---

# Gantt: bar hover, focus and selection

Gap (med): Blue Design bars are `div`s with only an aria-label. Only the row label is a button. Reference gives a hover tooltip and row-level selection (`app.js` 5698-5910, `onPipelineTooltipMove`, `hidePipelineTooltip`).

Do ONE thing: make each bar a focusable button that selects the task, and shows a tooltip with title, dates and percent on hover and focus.

Steps:
1. `Gantt.tsx`: bar becomes `<button type="button">`, calls `onSelectTask(id)`, `aria-label` = title, dates, percent.
2. Tooltip: reuse the Blue Design tooltip primitive if one exists (search `packages/ui` for `Tooltip`); otherwise a small absolutely positioned element shown on `:hover` and `:focus-visible`. Hover changes colour only, never size (AGENTS.md section 11).
3. Test: `Gantt.test.tsx` renders, clicking a bar calls `onSelectTask` with its id (assert the outcome, not the sentence).

Acceptance: test passes; screenshot after hovering a bar at 1280 px, and a keyboard Tab focus ring visible.

## Log

## Retro

Retro: Tailwind @source for packages/data was missing, so tooltip classes vanished. Check built CSS for new classes before screenshots. WISH: a script that greps dist CSS for classes used in a changed package, and a shot option to hover (not only click) for tooltips.
