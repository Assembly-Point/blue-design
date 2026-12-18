---
id: 2026-12-18-ship-merge-gantt-live
kind: ship
app: gantt
title: merge gantt-live
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: ship-76
created: 2026-12-18T07:06:28.034Z
claimed: 2026-12-18T13:15:28.230Z
heartbeat: 2026-12-18T13:25:47.809Z
deadline: 2026-12-18T13:35:28.230Z
pr: https://github.com/Assembly-Point/apds/pull/207
completed: 2026-12-18T13:31:40.405Z
---

PR https://github.com/Assembly-Point/apds/pull/207, branch agent/gantt-live, worktree C:\Users\demersa\Documents\GitHub\apds-gantt-live

## Log

- 13:25 waiting
- 13:22 waiting
- 13:18 PR 207 MERGED by AldeRoberge 13:17:27Z (not by me); branch deleted; watching Deploy 50303306812
- 13:17 CI
- 13:15 orchestrator beat: CI queued on shared runner
- 13:15 released (attempt 1): deadline passed
- 13:11 CI
- 13:08 CI
- 13:04 CI
- 13:03 CI
- 13:03 CI
- 13:01 CI
- 12:57 CI
- 12:57 CI still running on 50297765742
- 12:54 CI
- 12:51 waiting on CI for PR 207
- 12:48 checks green locally; CI run 50297765742 on new head; flaky 30s timeout in Gantt live test on older run (12:37), watching
- 12:47 rebased, pushed; visual proof done (1280/390 light+dark, show-more clicks); running checks
## Retro

PR 207 rebased on b64471f6 (#212), force-with-lease pushed, checks green locally (check.mjs, layers, i18n, tsc, vitest data 292/292, biome). Visual proof: kitchen schedule 1280/390 light+dark before/after Show 1 more, rows reveal (PNGs copied to apds-parity tmp). Not merged by me: AldeRoberge merged 13:17:27Z while run 50297765742 (queued 33 min, then cancelled) was still pending; branch deleted after MERGED. CI on the new head (50303243897) and main CI/Deploy (50303306812) still queued 13+ min on the shared pool at 13:30Z: Deploy not confirmed live. Findings: Gantt label column scrolls out of view on phones (390) and in the horizontal timeline; 'maintenant' ruler tick missing. Earlier run 50296141787 failed on a 30 s timeout in Gantt.test.tsx:311 under coverage (slow runner). WISH: a shipper script that waits for a queued run with a log line per poll and reports the runner backlog. Faster next time: check runner queue before pushing.
