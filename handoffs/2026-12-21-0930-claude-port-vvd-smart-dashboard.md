# Port the best UI ideas of vvd-smart-dashboard

## Asked

Audit vvd-smart-dashboard's UI layer and port only its best reusable ideas into Blue Design (branch `port/vvd-smart-dashboard`, PR, no migration of the source repo).

## Plan

- [x] Audit source tokens, primitives, layout, patterns against packages/tokens, ui, adaptive, commands
- [x] Tokens: six-step severity ladder `--ap-tier-1..6` with contrast tests
- [x] Primitives: `useBurnInShift` (+ `burnInOffset`), `useFitRows` with tests
- [x] Biome, typecheck, tests; PR with gap table

## Decisions

- Tier steps 1, 2 and 4 alias ok, warn and danger: one colour never has two values.
- `useBurnInShift` lives in ui (it needs `motionReduced`); the shift is never skipped under reduced motion, only the easing is.
- Skipped: off-hours schedule (hardcoded Mon to Fri hours, French labels), Apple system colours (blue-design has its own palette), glass blur tokens (Glass exists), command search (packages/commands covers it), panel board (SplitPane covers it).

## Files touched

- packages/tokens/src/tokens.css, contrast.test.ts
- packages/ui/src/burnInMath.ts, useBurnInShift.ts, useFitRows.ts (+ tests), index.ts

## Changelog line

Severity colours for a six-step scale, plus hooks that keep always-on screens safe from burn-in and cards without scrolling free of cut-off rows.
  fr: Des couleurs de gravité pour une échelle à six niveaux, et des hooks qui protègent les écrans toujours allumés contre la rémanence et évitent les lignes coupées dans les cartes sans défilement.

## Retro

Duration: about 40 min; Verified how: vitest on new files, biome, tsc; Wasted time on: hook noise from a broken local plugin; Faster next time: start `npm ci` first; Perfect? no; Follow-up: see PR parity checklist
