---
id: 2026-12-18-implement-deploy-flakes-tests-time-out-at-5-s-on-the-loade
kind: implement
app: tooling
title: Deploy flakes: tests time out at 5 s on the loaded shared runner (check-storage.test.ts, docTopics.test.ts): raise the default test timeout
priority: 1
budget_min: 25
attempts: 0
status: completed
agent: impl-99
created: 2026-12-18T06:06:59.727Z
claimed: 2026-12-18T06:07:22.489Z
heartbeat: 2026-12-18T06:10:52.100Z
deadline: 2026-12-18T06:32:22.489Z
pr: https://github.com/Assembly-Point/apds/pull/194
completed: 2026-12-18T06:19:39.836Z
---

Deploy run on 862b64f failed in 'npm run test:report' because scripts/check-storage.test.ts hit vitest's default 5 s timeout (1759 other tests passed); an earlier Deploy failed the same way in apps/site/src/docTopics.test.ts (another session bumped that one file only). The self-hosted runner pool is shared and saturated, so ANY slow test can fail a Deploy, which blocks the site update (the last green Deploy was #184; many others were cancelled by newer pushes). Root fix: set a project-wide default testTimeout (and hookTimeout) of 30000 ms in the vitest config(s) used by scripts/test-report.mjs and npm run test (find with git grep -n 'defineConfig' vitest* vite* ; there may be a root vitest.config/workspace and per-package ones: set it in the shared place, not per test), keep per-test overrides, and make sure test-report.mjs does not run files with 0 isolation overhead assumptions. Do not weaken any assertion or skip a test. Also check why check-storage.test.ts is slow (it likely scans the whole repo synchronously: if a cheap cache or a narrower glob halves it, do it, else leave). Proof: run the two named tests locally under CPU load (e.g. run them while a build runs) and show they pass with the new timeout, 
 RUN  v5.1.2 C:/Users/demersa/Documents/GitHub/apds-parity


 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  01:06:57
   Duration  2.53s (tests 98%, transform 2%) duration, plus node scripts/check.mjs, check-layers, biome, tsc --noEmit. PR body explains the flake and the runner saturation. Rebase on origin/main first.

## Log

## Retro

Main already had testTimeout 30000 from #192, so the PR only added hookTimeout and the shared-config comment. Rebase conflict in vitest.config.ts was resolved by keeping both intents. Probe test (6.5 s, no explicit timeout) passed under CPU load. Would check origin/main for an existing fix before writing the change. Did not run the Deploy workflow itself. WISH: taskq show should print the full body, not truncate it.
