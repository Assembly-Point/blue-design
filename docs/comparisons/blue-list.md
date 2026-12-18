# Blue List vs Blue Design (scout-4, 2026-12-17)

Scope: Gantt in depth, the rest mapped. Reference: `C:\Users\demersa\Documents\GitHub\blue-list` (dev server https://localhost:8443, started with `PORT=8443 node scripts/dev-server.js`). Blue List has no seeded data, so most views render empty or skeleton; the Gantt was read from source, not from a loaded board.

## Method and limits
- Seeded `tp-onboarded=1` in localStorage to skip the onboarding gate. Captured index, dashboard, kanban, gantt, table at desktop, phone (390) and dark.
- Desktop captures for gantt, table and most pages hit `Page crashed` under machine load (sibling agents). Not retried for lack of time.
- Reference runtime errors seen: `Skeleton is not defined`, `ViewTabs is not defined` (phone and table, gantt). Blue List's own bug, not Blue Design.
- Blue Design: only the demo landing (`https://alderoberge.com/design/demo`) was captured. The Blue Design Gantt, Kanban and Calendar were not screenshotted; Blue Design side is from source.

## Screenshots
Reference (`tmp/parity/2026-12-17-scout-blue-list-whole-app-vs-blue-design/`): `ref-index.png`, `ref-index-phone.png`, `ref-index-dark.png`, `ref-kanban.png`, `ref-kanban-desk.png` (blank, crash), `ref-kanban-phone.png`, `ref-kanban-dark.png`, `ref-gantt.png` (onboarding), `ref-gantt-phone.png`, `ref-gantt-dark.png` (empty skeleton), `ref-table-phone.png`, `ref-table-dark.png`, `ref-dashboard-desk.png`.
Blue Design: `blue-design-demo.png` (components landing, shows a tour dialog and the spinners catalog).

## Capability table
| Capability | Reference (Blue List) | Blue Design | Gap |
| --- | --- | --- | --- |
| Gantt bars: draw from start to end with progress | Yes, `gantt-ui-bar.js` | Yes, `packages/data/src/Gantt.tsx` (76 lines), bar fill = progress | low |
| Gantt: drag bar to move dates | Yes, pointerdown/move/up in `gantt-ui-bar.js` | No, read-only | high |
| Gantt: drag bar edge to resize | Yes, `resize` handler in `gantt-ui-bar.js` | No | high |
| Gantt: zoom (wheel or pinch, animated) with view modes | Yes, `zoomAnim`, `levelInfo`, `computeTimelineWidth` in `gantt-ui-bar.js` / `gantt-ui-chart.js` | No, fixed `dayWidth` prop | high |
| Gantt: today marker and weekend shading | Yes (column highlight seen in `ref-gantt-dark.png`) | No | med |
| Gantt: sticky date ruler on scroll | Yes, scroll listeners in `gantt-ui-bar.js` | Partial: horizontal scroll only, no header | med |
| Gantt: sections and grouping, sort, filters | Yes, `gantt-model-section.js`, `gantt-model-sort.js`, `gantt-filters.js` (1179 lines) | No | high |
| Gantt: subtasks, project rows | Yes, `gantt-ui-subtask.js`, `gantt-ui-project.js` | No | med |
| Gantt: dependencies between tasks | Not found in grep (`dependen`); no | No | low |
| Gantt: keyboard use | Partial (click and change listeners) | Only the row button is focusable | med |
| Gantt: empty state | Shows skeleton, not a message | Yes, `labels.empty` (text) | Blue Design better |
| Gantt: language | Hardcoded FR strings in parts | Labels via `useDataT`, i18n | Blue Design better |
| Gantt: data model with tests | `gantt-model.parts.json` | `gantt-model.ts` + `gantt-model.test.ts` | Blue Design better |
| Kanban | Yes, `components/kanban/kanban-ui-smart.js` (1370 lines) | `board-model.ts` (cardsByColumn, moveCard) exists; UI not read | not compared |
| Mobile phone layout | Sidebar collapses; some pages crash/throw | Not checked this run | not compared |
| Dark mode | Yes (`ref-gantt-dark.png`, `ref-index-dark.png`) | Yes via tokens (not verified) | not compared |
| Assistant, backup, automations, sync | Present in reference nav (`automations.html`, `backup.html`, `assistant.html`) | Not read; `packages/shell` has DataDialogs, undo, backup-ish pieces | not compared |

## Gap summary
- Biggest loss for a Blue List user on day one: Gantt cannot be edited (no drag, no resize, no zoom, no sections). The Blue Design Gantt is a display widget; Blue List's is an editor. Replacing it now would be a downgrade.
- Blue Design wins on data model, empty state and i18n. Keep those when porting.

## Reference files to port from
- `blue-list/components/gantt/gantt-ui-bar.js` (drag, resize, zoom, scroll)
- `blue-list/components/gantt/gantt-ui-chart.js` (wheel and click handling, timeline)
- `blue-list/components/gantt/gantt-filters.js` (filters, sort, sections)
- `blue-list/components/gantt/gantt-model-section.js`, `gantt-model-sort.js`, `gantt-model-day.js`

Blue Design files to change: `packages/data/src/Gantt.tsx`, `packages/data/src/gantt-model.ts`, `packages/data/src/gantt-model.test.ts`, demo in `packages/data/src/demos/componentDemos.tsx`.
