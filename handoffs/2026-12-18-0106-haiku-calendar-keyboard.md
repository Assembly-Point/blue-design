# Calendar keyboard navigation and item dialog

Asked: parity task implement-calendar-keyboard-navigation-and-item-dialog (agent impl-35).

Plan
- [x] keyboardTargetDate and addMonths in board-model.ts, tests
- [x] Calendar.tsx: roving focus grid, arrows, PageUp/PageDown, Home, Enter/Space, dialog
- [x] fr/en catalog keys, demo section on the Data page
- [x] Checks: vitest data (125 pass), check.mjs, biome, tsc
- [x] Proof: keyboard probe via shot.mjs eval, dialog 1280 dark and 390 light, focus ring

Decisions
- Focus ring is an inline outline with var(--ap-accent). The global focus-visible rule
  and perf-shadows-off mode hide box-shadow rings, and Tailwind focus-visible variants
  are not emitted in this build.
- Item buttons are tabIndex -1; Enter on the day opens its first item.

Files touched: packages/data/src/{Calendar.tsx,board-model.ts,board-model.test.ts,catalog.ts},
apps/site/src/demo/{DataDemo.tsx,catalog.demos.ts}, CHANGELOG.md.

Retro
- Duration: about 35 min.
- Verified how: vitest, shot.mjs eval title for focus and dialog, screenshots 1280 and 390.
- Wasted time on: Tailwind focus-visible variants not generated; box-shadow hidden by perf mode.
- Perfect? no. Follow-up: CardGrid uses outline-acc on focus-visible and may also be transparent.
