---
id: 2026-12-18-ship-merge-kanban-move
kind: ship
app: kanban
title: merge kanban-move
priority: 1
budget_min: 20
attempts: 3
status: failed
agent: 
created: 2026-12-18T06:53:47.117Z
claimed: 
heartbeat: 
deadline: 
pr: 
---

PR https://github.com/Assembly-Point/apds/pull/205, branch agent/kanban-move, worktree C:/Users/demersa/Documents/GitHub/apds-kanban-move

## Log

- 13:25 released (attempt 3): PR 205 rebased twice onto main (now db51c360 on 9af593a7), local checks + screenshots green; CI run 50303251597 queued on self-hosted pool for 30+ min (earlier run 50299253195 cancelled). Not merged. Retry: gh pr checks 205 --watch, then gh pr merge 205 --squash, then git push origin --delete agent/kanban-move after MERGED, remove worktree apds-kanban-move.
- 13:19 CI run 50303251597 queued (earlier run cancelled), waiting
- 13:15 orchestrator beat: CI queued on shared runner
- 13:15 released (attempt 2): deadline passed
- 13:10 CI job queued on self-hosted pool (run 50299253195), waiting
- 13:08 CI still running
- 13:04 CI pending run 50299253195, still shipping (rebased, awaiting green)
- 13:04 CI pending
- 13:01 CI pending run 50299253195
- 13:01 CI still running
- 12:59 CI rerunning after rebase
- 12:55 CI rerunning
- 12:53 CI still running
- 12:53 rebased again onto main 9af593a7, CI rerunning
- 12:49 CI running, waiting on PR 205 checks
- 12:49 PNGs
- 12:46 local checks + screenshots OK; CI pending on run 50297760575
- 12:43 rebased
- 12:43 rebased agent/kanban-move onto origin/main b64471f6, pushed
- 06:59 released (attempt 1): PR 205 not merged: GitHub Actions does not start jobs (billing: 'recent account payments have failed or spending limit'); CI runs 50244090364 and 50244229169 failed in 7-8 s with no steps. Branch agent/kanban-move at b80a7637 is rebased on db7ab78e, pushed, lint/tsc/tests/build/visual checks pass locally. Needs Alex to fix billing, then gh workflow run CI --ref agent/kanban-move and merge.
- 13:17 PR 205 MERGED by Alex (squash 62a73e25) while my CI run 50303251597 was queued; I did not merge it. Branch agent/kanban-move deleted after MERGED; worktree apds-kanban-move removed. PNGs copied to apds-parity tmp.
## Retro
Duration: about 95 min. Verified: check, check-layers, check-i18n, tsc, vitest packages/data (284 pass), biome, screenshots 1280 dark picker and 390 light picker (picker visible, layout OK; 390 board scrolls horizontally).
Slow: runner queue 30+ min (run 50297760575 done in 1m46s, then a rebase onto main 9af593a7 queued run 50303251597 for 30+ min). Two monitors duplicated notifications.
WISH: taskq done must work on a task already moved to failed, or a 'released' state. WISH: a shipper should check `gh pr view --json state` before waiting on CI, since the PR may already be merged.
Retro note: the `done` command failed (file not in working/), so the record was edited by hand.
