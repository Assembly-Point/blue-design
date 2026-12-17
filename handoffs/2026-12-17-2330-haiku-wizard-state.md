# Wizard state machine (step 1 of guided wizard)

## Asked

Pure state machine for a guided step wizard, from Folding's wizard.ts. Task: 2026-12-17-implement-wizard-state-machine-step-1-of-guided-wizard (impl-5).

## Plan

- [x] worktree and npm ci
- [x] packages/ui/src/wizardState.ts
- [x] packages/ui/src/wizardState.test.ts (11 tests, passing)
- [x] biome, changelog line
- [ ] PR and ship task

## Decisions

- Skip advances to the next step; refused on a required step.
- Progress done = answered or skipped steps.
- Reset keeps answers unless clearAnswers is set.

## Files touched

- packages/ui/src/wizardState.ts
- packages/ui/src/wizardState.test.ts
- CHANGELOG.md
- handoffs/2026-12-17-2330-haiku-wizard-state.md

## Changelog line

Guided wizard: the step logic (next, back, skip, jump to a finished step, reset, progress) is in place and tested; the screens come next.
fr: Assistant guidé : la logique des étapes (suivant, précédent, passer, aller à une étape terminée, réinitialiser, progression) est en place et testée; les écrans suivront.

## Retro

Duration: ~25 min; Verified how: vitest 11/11, biome; tsc not run (memory, relying on CI); Wasted time on: npm ci wait; Faster next time: start npm ci first thing; Perfect? no; Follow-up: UI component (step 2).
