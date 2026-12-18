# Blue List task views vs Blue Design, re-scout 4 (scout-24, 2026-12-18)

## Method and limits
- Reference: Blue List dev server `https://localhost:8443` (launched and stopped by this scout). Signed out, so every data view renders a grey skeleton (`kanban.html`, `table.html`, `calendar.html` at 1280, 390, dark). No data, no empty or error state reachable.
- The sign-in-free demo (`dist/demo`, built by `scripts/build-demo.js`) could not be built: `esbuild` is not installed in the reference checkout. I did not run `npm install` there. Fix: `npm install` in blue-list, then `node scripts/build-demo.js --serve`. Until then, reference data views are compared by source only.
- `/demo/` on the dev server is 404 (expected; the demo is only in `dist/demo`).
- Blue Design: live `demo/variant/kanban-lanes/`, `data-table-ledger/`, `calendar-month-week/`, and farm pages `app/kitchen/`, `app/chess/`, all 1280 and 390, light and dark where noted. No console errors. The live footer showed build `fc381d6`, which may lag `860cf610` (local main) by a Deploy.
- Not re-scouted this round: Gantt (pending tasks already cover it), Lightbox, Pager, Wizard and Colour picker had no reachable reference view.

## Screenshots
Reference (`tmp/parity/bluelist-rescout-4/`): `ref-kanban-1280.png`, `ref-kanban-390.png`, `ref-kanban-dark-1280.png`, `ref-kanban-empty-390.png`, `ref-table-1280.png`, `ref-table-390.png`, `ref-calendar-1280.png`, `ref-calendar-390.png`. All skeleton.
Blue Design: `apds-kanban-1280.png`, `apds-kanban-390.png`, `apds-kanban-dark-1280.png`, `apds-table-1280.png`, `apds-table-390.png`, `apds-calendar-1280.png`, `apds-calendar-390.png`, `apds-farm-kitchen-1280.png`, `apds-farm-chess-1280.png`.

## Capability table
| Capability | Reference (Blue List) | Blue Design | Gap |
| --- | --- | --- | --- |
| Kanban drag between columns | Yes, dragstart and drop (`components/kanban/kanban-ui-smart.js` ~629-690) | Yes, `packages/data/src/Kanban.tsx` 140-185 (`onDragOver`, `onDrop`, `move`) | none |
| Kanban move with keyboard | Arrow keys move focus between cards (`kanban-ui-move.js` 466-480) | Only the arrow buttons on each card (focusable buttons); cards are not focusable | med |
| Kanban card right-click menu | Yes, `oncontextmenu` opens `cardMenu` (`kanban-ui-smart.js` 625) | No | high |
| Kanban open card detail | Click opens `kb-detail` aside; Enter opens it (`kanban-ui-smart.js` 1316, 617) | No detail panel | high |
| Kanban multi-select | Shift and Ctrl click (`pickCard`) | No | med |
| Kanban search, sort, smart filter, AI ask | Yes (`kanban-ui-smart.js` 269, 315, 396, 413) | No | med (AI low) |
| Kanban empty column | Not seen (signed out) | Yes, "Data.Kanban.Empty" text in column list (phone tabs) | Blue Design ok |
| Kanban phone 390 | Not seen (signed out) | Column tabs with count badges, one column at a time, arrow buttons; the list cuts at the right edge (intentional tabs) | low |
| Table facets and group by | Filter and sort in table toolbar (`table-ui.js` line 5) | Toolbar with search, Group by, column chooser, per-column select facets, 10,000 rows grouped (`apds-table-1280.png`) | Blue Design ahead |
| Table column drag reorder | Yes | Yes (`DataTable.tsx` line 89, `table.reorder`) | none |
| Table status and due chips (overdue flag) | Yes, `tb-chip` with `is-overdue` (`table-ui-statut.js` 884-891) | Plain text status, due date text | med |
| Table pinned column | Not found | Not found | none (neither has it) |
| Table phone 390 | Not seen (signed out) | Search, group and columns controls wrap into three rows before the table; first columns only | med (toolbar eats the screen) |
| Calendar month and week, today, nav | Yes (`calendar-ui.js`, `calendar-grid.js`) | Yes, month grid with prev, next, today, view toggles (`Calendar.tsx`, 145 lines) | none for the basic grid |
| Calendar drag event to reschedule | Yes, pointer drag with drop target and Escape cancel (`calendar-drag.js` 171-197) | No, chips are static | high |
| Calendar keyboard | Global keydown during drag (`calendar-drag.js` 134, 197); day buttons with full-date labels (`calendar-grid.js` 68) | Section has an `aria-label` only; no key handling | high |
| Calendar event popup and pending state | `calendar-popup.js`, `calendar-pending.js` | No | med |
| Calendar dark and phone | Not seen | Renders at 1280 and 390 (`apds-calendar-390.png`), light only checked | low |
| Progress bar | Used across cards and jobs (150 files reference, mostly progress markup) | `packages/ui/src/Progress.tsx` exists (for long jobs) | not compared in depth |
| Lightbox | 0 hits in reference | 0 hits in APDS | not needed |
| Pager | 1 file in reference | None in APDS | low, not filed |
| Wizard | Onboarding (`components/onboarding/avatar-step.js`, step flow) | None in APDS | med, not filed (no tests of a reference wizard) |
| Colour picker | 10 reference files mention colour pickers (grep, not verified per file) | None in APDS (`Colour` is tokens only) | med, not filed (needs a precise reference file first) |
| Chess | No chess view found in reference components | `app/chess/` live and rendering | not comparable |

## Verdict per component
- Kanban: **almost**. Drag, columns and the arrow buttons work. Missing right-click menu, keyboard card focus, card detail and multi-select. Filed `implement-kanban-card-right-click-menu-and-keybo` (P1) and `implement-kanban-card-detail-panel-with-shift-ct` (P2).
- Calendar: **not yet**. Grid and navigation are fine; events cannot be moved and have no keyboard. Filed `implement-calendar-drag-event-to-another-day-and` (P2).
- Table (DataTable): **almost**. Blue Design is ahead on group by, facets and 10,000-row scale. Reference is ahead on overdue and status chips. Phone toolbar wraps to three rows. No task filed (status chip is a small gap; phone toolbar is covered by the grading viewer toolbar task pattern, not re-filed).
- Lightbox: **not needed** (no reference view).
- Pager: **not yet** (one reference file; low value).
- Progress: **almost**, not compared in depth.
- Wizard: **not yet**. Blue Design has no stepper; onboarding in Blue List depends on it.
- Colour picker: **not yet**. No component in APDS; reference usage not pinned to a file.
- Chess: **not comparable** (no Blue List view).

## Top 3 gaps
1. Kanban cards cannot be opened, right-clicked or focused with the keyboard (P1 task filed).
2. Calendar events cannot be dragged to another day and have no keyboard move (P2 task filed).
3. No wizard or colour picker component in APDS. Needs a reference file pick before a task is written.

## Files
- Reference: `C:\Users\demersa\Documents\GitHub\blue-list\components\kanban\kanban-ui-smart.js`, `kanban-ui-move.js`, `components\calendar\calendar-drag.js`, `calendar-grid.js`, `components\table\table-ui.js`, `table-ui-statut.js`, `scripts\build-demo.js`.
- Blue Design: `C:\Users\demersa\Documents\GitHub\apds\packages\data\src\Kanban.tsx`, `Calendar.tsx`, `DataTable.tsx`, `packages\ui\src\Progress.tsx`, `packages\data\src\variants.ts`.

## Filed tasks
- `2026-12-18-implement-implement-kanban-card-right-click-menu-and-keybo` (P1)
- `2026-12-18-implement-implement-calendar-drag-event-to-another-day-and` (P2)
- `2026-12-18-implement-implement-kanban-card-detail-panel-with-shift-ct` (P2)
Titles were saved with a doubled "implement:" prefix (taskq adds it). Cosmetic.

## Retro
WISH: a `scripts/build-demo.js` run that installs or documents the missing `esbuild` (or a checked-in `dist/demo`) so the reference data views can be seen signed out.
WISH: `scripts/demo-urls.mjs` listing the variant ids (`/design/demo/variants/` is JS-rendered; curl gave no links).
