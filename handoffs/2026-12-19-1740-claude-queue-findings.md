# Problems found while testing pull requests

## Asked
"Fix everything": every problem reported by the PR queue session.

## Plan
- [x] XYChart: last date cut off; BarChart: long names overlapped (labelFit.ts)
- [x] Sheet made the page inert twice: useInertOthers removed, inertOutside now counts holders like it did
- [x] Builder: tab title follows the language; text on an accent box is readable (chess pawn)
- [x] Demos for DayPlanner, PriorityTriangle, VerdictPanel, StopTimeline (docs.planning.tsx)
- [x] VerdictPanel: long messages wrap on phones (found with the new demo)
- [x] Changelog: 46 repeats removed, 141 garbled lines decoded, parser lists a repeat once; frost-night share copy too

## Decisions
- On a narrow bar chart, names are skipped only when one word is wider than its slot. The tooltip and table keep all names.
- Union merges can still put a repeat in the file, so the parser drops it instead of a check that would fail CI.

## Retro
- Verified how: unit tests, typecheck, label overlap measured in the browser, screenshots at 1280 light and 390 dark, demo controls used, contrast measured on the built builder.
- Faster next time: use a 2000 px tall window for section screenshots, so the phone bars do not cover them.
- Perfect? yes
