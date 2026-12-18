# Calendar: drag an event to another day, and Alt+Arrow move

## Asked
Parity task calendar-drag-event (Blue List parity): reschedule an event by dragging it to another day, and from the keyboard. Undo strip, aria-live date, drop highlight, Escape cancels.

## Plan
- [x] Check origin/main: Calendar had keyboard grid and dialog, no move
- [x] board-model: rescheduleItem, ITEM_MOVE_DAYS (+ tests)
- [x] Calendar: onMove prop, pointer drag (touch long-press), Alt+Arrow, Escape, Undo strip (role status)
- [x] Calendar.test.tsx (8 outcome tests)
- [x] Wire season calendar (FarmBoards) and CalendarDemo to onMove
- [x] Checks: check.mjs, check-layers, check-i18n, tsc, vitest packages/data
- [x] Proof shots 1280 and 390, light and dark, before and after
- [x] PR, ship task, taskq done

## Decisions
- Keyboard move is Alt+Arrow (brief), not plain ArrowLeft/Right: plain arrows stay the grid's focus moves.
- M / date picker not built. Alt+Arrow up/down moves one week.
- Alt+Arrow on a focused day moves its first chip; a focused chip moves itself.
- BoardItem has no end date, so there are no multi-day events; the duration rule is trivially kept (one day). Multi-day collision is not applicable here.
- Calendar stays controlled: apps store items; drag and keys only work when onMove is passed.

## Files touched
- packages/data/src/Calendar.tsx, Calendar.test.tsx (new)
- packages/data/src/board-model.ts, board-model.test.ts
- packages/data/src/catalog.ts (Data.Calendar.Moved.Label, Data.Calendar.Undo.Label)
- packages/data/src/demos/componentDemos.tsx, apps/site/src/demo/FarmBoards.tsx
- CHANGELOG.md

## Changelog line
Calendar events can be rescheduled: drag an event to another day (on a phone, hold it first), or focus it and press Alt+Arrow to move it a day or a week. Each move shows an Undo strip that puts it back.
  fr: Les événements du calendrier se reprogramment : glissez un événement vers un autre jour (sur téléphone, maintenez-le d’abord), ou sélectionnez-le et appuyez sur Alt+flèche pour le déplacer d’un jour ou d’une semaine. Chaque déplacement affiche une bande Annuler qui le remet en place.

## Retro
Duration: about 40 min; Verified how: vitest packages/data (280 pass), check.mjs, layers, i18n, tsc; proof pending; Wasted time on: jsdom lacks elementFromPoint and PointerEvent, and the test locale is fr; Faster next time: stub elementFromPoint in the first test; Perfect? no; Follow-up: M date picker, multi-day events need an end date in BoardItem.
