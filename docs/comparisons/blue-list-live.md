# Blue List live vs Blue Design: lists, gantt, kanban, assistant, backup, automations, mobile

Scout: scout-17. Task: 2026-12-18-scout-blue-list-live-screens-vs-blue-design-lists-drag-and-dr.
Read-only: Blue List was only viewed (no typing, no data changes). Blue List was launched by this scout and is stopped at the end.

## What was actually seen

- Reference home (`https://localhost:8443/`, FR): marketing landing, "Voir une démo" button. Shots: `tmp/parity/2026-12-18-scout-blue-list-live-screens-vs-blue-design-lists-drag-and-dr/ref-home-1280.png`, `ref-home-390.png`.
- Reference app shell without sign-in (`gantt.html`, `kanban.html`, `table.html`): the sidebar (Dashboard, Assistant, Gantt, Calendrier, Tableau, Kanban, Mindmap, Parcours, Documents, Notes, Avancé, Paramètres) and the top bar (undo/redo, history, Chercher Ctrl K) render, but every content area is a grey shimmer skeleton. No data, no empty state, no error state. Shots: `ref-gantt-1280.png`, `ref-gantt-dark-1280.png`, `ref-kanban-1280.png`, `ref-table-1280.png`.
- Reference demo (`/demo/`): 404 on the running server. The demo is built into `dist/demo` by `scripts/build-demo.js`, and that folder does not exist in the running checkout. Not built (no edits in the reference repo). The real data views of Blue List therefore could not be screenshotted; this is a gap in the scout, not a verdict on Blue List's data UI.
- Phone width (390) of the reference: landing only. App shell at 390 not captured (blocked by the same sign-in gate).
- Blue Design live: `https://alderoberge.com/design/demo/data/` (Timeline gantt-like bar chart with Day/Week/Month, queue with running, waiting, finished, up/down/remove buttons), `demo/assistant/`, `demo/settings/`, `automations/`. Shots: `blue-design-data-1280.png`, `blue-design-data-390.png`, `blue-design-assistant-1280.png`, `blue-design-settings-1280.png`, `blue-design-automations-1280.png`, `blue-design-kanban-dark-1280.png` (this one is the data page, the kanban click failed: no Blue Design kanban shot yet).
- The Blue Design demo/data page logs 5 x HTTP 401 in the console. Check before the next scout.

## Gap table

| Capability | Reference (Blue List) | Blue Design | Gap |
| --- | --- | --- | --- |
| Gantt view | `components/gantt/*.js`, about 11,000 lines across 17 files: rows, sections, subtasks, pointer drag and resize of bars, keyboard, filters, trello-style board, day model | `packages/data/src/Gantt.tsx`, 76 lines; demo timeline bars with Day/Week/Month only | high (existing pending gantt tasks cover zoom, ruler, sections, segments, stress, phone) |
| Kanban | `components/kanban/kanban-ui-smart.js` (1370 lines, dragstart/dragover/drop, keyboard in `kanban-ui-move.js`, `contextmenu`), `kanban-ai.js` (1010 lines, AI assist) | `packages/data/src/Kanban.tsx`, 185 lines; no keyboard move or context menu found by grep | high: drag between columns and right-click card menu are expected on day one |
| Kanban AI assist | `kanban-ai.js` | none | low (nice to have, depends on assistant) |
| Assistant | assistant.html + `components/agent/assistant-chat-composer.js` | `demo/assistant/` shows the empty composer, three suggestion chips, mic and mute, send; outline shimmer while listening (matches the "click the box" copy) | med: visual parity fine; behaviour not compared (reference data gate) |
| Settings | settings.html, profile, shortcuts | `demo/settings/` and `settings/appearance` exist | not compared at depth (reference gate) |
| Automations | automations.html, `components/automations` | `Blue Design automations/` page with rule list, `packages/automations/src/RulesPage.tsx`, `RuleForm.tsx` | med: reference not seen |
| Backup / export | backup.html (16 lines, thin page) | `packages/shell/src/DataDialogs.tsx`, `packages/systems/src/save/*` | low: reference page is almost empty |
| Empty / loading / error | Shimmer skeleton forever when signed out, no empty state seen | Data page shows Running, Waiting, Finished, Failed rows | Blue Design ahead on states visible in its demo |
| Phone 390 | landing only | `blue-design-data-390.png` shows the layout, not yet checked for the sidebar | unknown |
| Light and dark | Blue List light only seen; gantt dark shot shows the same skeleton | Blue Design data page light and dark both fine | low |

## Harsh read

1. Blue List's real product (gantt, kanban, table, mindmap, calendar) lives in about 15,000 lines of its own components. Blue Design has 76 lines for Gantt and 185 for Kanban. Blue Design will not replace Blue List's views without these.
2. Kanban is the worst gap: the reference has smart drag, keyboard move and a right-click menu. Blue Design Kanban has none of these as far as the code shows.
3. Nothing in this scout proves Blue List's data UX (only its chrome). The next scout needs a built `dist/demo` (run `node scripts/build-demo.js --serve` in the reference, outside this scout's scope) or a signed-in test account, which Alex must approve.

## Files

- Reference: `C:\Users\demersa\Documents\GitHub\blue-list\components\gantt\`, `components\kanban\kanban-ui-smart.js`, `components\kanban\kanban-ui-move.js`, `components\kanban\kanban-ai.js`, `gantt.html`, `kanban.html`, `table.html`, `demo\` (not built), `scripts\build-demo.js`.
- Blue Design: `C:\Users\demersa\Documents\GitHub\apds\packages\data\src\Gantt.tsx`, `packages\data\src\Kanban.tsx`, `packages\data\src\Calendar.tsx`, `packages\automations\src\RulesPage.tsx`, `packages\automations\src\RuleForm.tsx`, `packages\shell\src\DataDialogs.tsx`.

## Filed implement tasks

See the retro of the task for ids. New tasks are only for gaps not already pending (gantt zoom, ruler, sections, segments, stress, phone, idle collapse, occupancy and live rows were already pending).
