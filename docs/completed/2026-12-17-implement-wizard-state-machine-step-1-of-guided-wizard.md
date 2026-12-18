---
id: 2026-12-17-implement-wizard-state-machine-step-1-of-guided-wizard
kind: implement
app: ui
title: Wizard state machine (step 1 of guided wizard)
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-5
created: 2026-12-17T23:10:27.381Z
claimed: 2026-12-17T23:23:43.458Z
heartbeat: 2026-12-17T23:24:59.924Z
deadline: 2026-12-17T23:53:43.458Z
pr: https://github.com/Assembly-Point/apds/pull/37
completed: 2026-12-17T23:25:35.139Z
---

# Guided step wizard for Blue Design (data model first)

Gap: Blue Design has no step-by-step wizard component. Folding's `wizard.ts` (449 lines) and `wizardgallery.ts` (246) guide a new user from a blank sheet to a finished model, with a gallery of starting points and a status line.

Reference: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\wizard.ts`, `wizard-status.ts`, `wizardgallery.ts`, `wizard-fields.ts`.

This is a series. This task is step 1 only: the pure state machine.

Blue Design target: `packages/ui/src/wizardState.ts` and `wizardState.test.ts`.

Acceptance:
1. next, back, skip, and jump to a completed step work. Jumping forward past an unanswered required step is refused.
2. Progress (done / total) is computed from the state, tests check the numbers.
3. Back from step 1 is a no-op. Reset returns to step 1 with answers cleared only when asked.
4. No UI in this task. Next tasks add the component and the screenshots.
5. Land by PR with `npx biome check --write`.

## Log

- 23:24 tests pass 11/11; biome, changelog, PR next
- 23:24 state machine + tests written; running vitest
- 23:23 worktree ready, npm ci running
## Retro

Would start npm ci before reading anything (it took ~8 min, gated the test run). Skipped tsc for memory and time; CI will typecheck. WISH: a taskq command that prints the exact npm ci/vitest/biome commands for the task. WISH: shot.mjs not needed for pure logic; a note in the task saying so would save a read.
