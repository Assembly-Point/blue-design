---
id: 2026-12-18-implement-implement-calendar-drag-event-to-another-day-and
kind: implement
app: calendar
title: implement: calendar drag event to another day and keyboard move
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-107
created: 2026-12-18T06:24:34.755Z
claimed: 2026-12-18T06:44:00.565Z
heartbeat: 2026-12-18T06:47:29.741Z
deadline: 2026-12-18T07:14:00.565Z
pr: https://github.com/Assembly-Point/apds/pull/204
completed: 2026-12-18T06:51:51.957Z
---

Calendar: drag an event to another day to reschedule, with keyboard (Blue List parity).

Route: https://alderoberge.com/design/demo/variant/calendar-month-week/ (variant id `calendar-month-week`).
Evidence: `tmp/parity/bluelist-rescout-4/apds-calendar-1280.png` (month grid and nav only; events are static chips, no drag, no popup, no keyboard).

Blue Design files: `packages/data/src/Calendar.tsx` (145 lines), add `Calendar.test.tsx` next to it if missing.
Reference to port from (read-only): `C:\Users\demersa\Documents\GitHub\blue-list\components\calendar\calendar-drag.js` (pointerdown on the grid at line ~171, drop logic, Escape cancel with the global keydown listener at ~197), and `calendar-grid.js` (day buttons with `aria-label` = full date, line ~68).

Do:
1. Pointer drag of an event chip from one day cell to another calls `onMove(eventId, newDate)`; during the drag the target day gets a highlight. Escape cancels and restores the chip.
2. Keyboard: the event chip is focusable; Enter selects it; with it selected, ArrowLeft/ArrowRight move it by one day and call `onMove`. Keep it simple: no time-of-day editing in this task.
3. Day cells keep an `aria-label` with the full date (weekday, day, month).
4. No layout shift on hover or focus (colour changes only).

Acceptance:
- Test: arrow-key move calls `onMove` with the next day's ISO date; Escape during drag does not call `onMove`.
- `npx vitest run packages/data` passes; `npm run check` clean.
- Screenshot at 1280 and 390 of the route, after dragging one event from Task 1 (1 Dec) to 2 Dec, light and dark. Save under `tmp/parity/`.

## Log

## Retro

Would check origin/main for an existing undo/status pattern first (Kanban strip reused). Faster: stub elementFromPoint and PointerEvent in jsdom tests from the start. WISH: a shot.mjs --eval that awaits a React flush would avoid reading className before commit; a jsdom PointerEvent polyfill in the test setup.
