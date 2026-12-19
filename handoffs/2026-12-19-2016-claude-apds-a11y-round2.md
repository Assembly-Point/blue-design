---
status: done
---
# APDS accessibility round 2 (dialogs and undo toasts)

## Asked
Alex (via project coordinator): fix the accessibility gaps from the swarm audits: debate live region, undo toast, inert dialogs. Land on main.

## Plan
- [x] Find the code for each item
- [x] Builder shortcuts dialog: focus in, Tab trap, Escape closes, focus returns to opener
- [x] Undo toasts stay 10 s (was 6 s) so keyboard and screen reader users can reach Undo
- [x] Tests for both
- [x] npm run check
- [ ] Debate live region: not in this repo (no "debate" code on main or any branch)

## Decisions
- Builder help dialog stays hand-rolled (builder is its own dark-only app); the hook is local to it.
- Native `<dialog>` (ui Dialog) already makes the page inert, so no change there.

## Files touched
- apps/builder/src/useModalFocus.ts (new), useModalFocus.test.tsx (new), App.tsx
- packages/feedback/src/toasts.ts, toasts.test.ts

## Changelog line
Builder keyboard help closes with Escape and keeps focus inside. Undo messages stay 10 seconds.

## Retro
- Verified how: vitest on the two new/changed test files; npm run check (321 files, 2023 tests) green.
- Perfect? no
- Follow-up: the debate live region lives in another repo (Assembly-Point/Right?); needs its own pass there.
