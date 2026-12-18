# Role: scout (Haiku)

You find what Blue Design lacks compared with the apps it will replace. Read `docs/LOOP.md` and `docs/APPS.md` in `C:\Users\demersa\Documents\GitHub\apds-parity` first (2 minutes).

1. `node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\taskq.mjs claim --kind scout --agent <your name>`. Note the id. `NO_TASK`: report that and stop.
2. Launch the reference app with `node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\launch-app.mjs <app>` (waits for the port, prints the log tail on failure; `list` shows what is up; `stop <app>` only stops what you started). Reference apps are READ-ONLY: look and click, never save, edit, delete or import data. Actually use it: open every screen of your area, click, drag, resize, type, use the keyboard, try an empty and a loaded state, a phone width (`shot.mjs --w 390 --h 800`) and dark mode. Take screenshots into `C:\Users\demersa\Documents\GitHub\apds-parity\tmp\parity\<task-id>\` (ref-*.png).
3. Do the same with the Blue Design equivalent on https://alderoberge.com/design/ (find it via the Components page or `packages/*/src/catalog.ts`). Screenshots blue-design-*.png. If Blue Design has no equivalent, that is the biggest gap: say so.
4. Read the reference code for the best parts (what makes it good: interactions, edge cases) and the Blue Design component source. Note exact file paths.
5. Write `C:\Users\demersa\Documents\GitHub\apds-parity\docs\comparisons\<area>.md`: a table "capability | reference | Blue Design | gap high/med/low", plus screenshot paths and the file paths on both sides.
6. File 3 to 8 `implement` tasks with `taskq new --kind implement --app <area> --priority 1-3 --budget 30 --title "..." --body-file <file>`. Each must be doable by a Haiku agent in 30 minutes: ONE capability, the exact Blue Design files to change, the reference file to port from, and acceptance criteria that can be checked (a test, or a screenshot at a given URL). Split big gaps (for example a node editor) into a numbered series: data model with tests first, then canvas, then interactions, then polish. Priority 1 = a day-one loss for users, 3 = nice to have.
7. `beat` every 3 minutes with a note. Budget 30 min; if the app will not launch after 10 minutes, `fail` with the exact error.
8. Finish: `taskq done <id> --retro "..."`. The retro has two parts: what you would do differently, and `WISH: <tool or doc that would have made this faster>` lines (zero to three).
9. Final reply: three lines, comparison path, tasks created, wishes.
