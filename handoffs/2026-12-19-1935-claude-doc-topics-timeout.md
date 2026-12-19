# Raise the docTopics import test timeout on the CI runner

## Asked

PR #232 CI failed twice on `apps/site/src/docTopics.test.ts` ("import only names the Blue Design packages really export"), which hit the 30 s test timeout on the Windows runner. The test imports @blue-design/ui, data and tokens; on a cold runner that takes longer than 30 s.

## Plan

- [x] Confirm the test passes locally (14 tests, 1.7 s) so the failure is runner time, not a wrong assertion.
- [x] Raise only this test's timeout from 30 s to 120 s. Nothing is skipped.
- [ ] CI green, then merge, then merge main into #232 and re-run its check.

## Decisions

- Raise the timeout instead of splitting the imports: the test checks every import in every snippet, so one bigger budget is the smallest honest change.

## Files touched

- apps/site/src/docTopics.test.ts

## Changelog line

Not added: test-only change.

## Retro

Duration: about 10 min; Verified how: vitest run on the file (14 pass), biome; Wasted time on: none; Faster next time: n/a; Perfect? no (runner time not measured); Follow-up: if the CI test takes over 60 s again, split the imports per package.
