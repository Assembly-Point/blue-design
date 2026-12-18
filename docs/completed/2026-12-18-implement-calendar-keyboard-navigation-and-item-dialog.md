---
id: 2026-12-18-implement-calendar-keyboard-navigation-and-item-dialog
kind: implement
app: data
title: Calendar keyboard navigation and item dialog
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-35
created: 2026-12-18T00:15:06.623Z
claimed: 2026-12-18T01:06:33.108Z
heartbeat: 2026-12-18T01:10:26.758Z
deadline: 2026-12-18T01:36:33.108Z
pr: https://github.com/Assembly-Point/apds/pull/81
completed: 2026-12-18T01:18:20.814Z
---

Goal: the Blue Design Calendar (@blue-design/data) is keyboard usable and opens an item in a dialog, as the vvd-calendrier calendar does.

Port from (read-only): C:\Users\demersa\Documents\GitHub\vvd-calendrier\public\calendar.js
- document keydown "/" focuses the search (line ~246): Blue Design equivalent is the command palette in packages/commands; only wire the calendar's own keys here.
- day cells carry aria-label with the full date and aria-current="date" for today (lines ~473-474). Copy that.

Change in Blue Design:
- packages/data/src/Calendar.tsx (145 lines today, 0 keyboard handlers): roving focus on day cells. Arrow left/right move one day, up/down one week, PageUp/PageDown change month (or week in week mode), Home goes to today. Enter or Space selects the focused day's first item.
- Each item becomes a real button; keep onSelectItem(id) and add a small dialog (packages/ui Dialog, footer prop with primary action on the right) showing title, date and any description. Close button far from the right edge, at least 24 px between content and actions (AGENTS rules).
- Pure helper in packages/data/src/board-model.ts for date arithmetic (already has addDays): add a function for keyboard target dates, with tests in board-model.test.ts.
- fr and en strings in the message files, no hardcoded text.

Acceptance:
1. Vitest: keyboard target date helper tests (month edges, leap day, week wrap) pass.
2. Test or Playwright check that ArrowRight on a focused day moves focus to the next day (assert focused date, not a sentence).
3. Screenshot of the calendar demo route at 390 px and 1280 px, light and dark, with the dialog open. Save in tmp/parity/<task-id>/.
4. Biome check on changed files.

## Log

## Retro

Would check Tailwind focus-visible variant output and the perf-shadows-off mode before writing ring classes, and open the dialog test sooner. WISH: a script that prints computed focus style and the perf mode flag in shot.mjs.
