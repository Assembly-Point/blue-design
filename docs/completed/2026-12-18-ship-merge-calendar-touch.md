---
id: 2026-12-18-ship-merge-calendar-touch
kind: ship
app: calendar
title: merge calendar-touch
priority: 1
budget_min: 20
attempts: 1
status: completed
agent: ship-77
created: 2026-12-18T08:23:59.775Z
claimed: 2026-12-18T13:15:28.378Z
heartbeat: 2026-12-18T13:37:22.138Z
deadline: 2026-12-18T13:35:28.378Z
pr: https://github.com/Assembly-Point/apds/pull/208
completed: 2026-12-18T13:37:44.667Z
---

PR https://github.com/Assembly-Point/apds/pull/208, branch agent/calendar-touch, worktree C:\Users\demersa\Documents\GitHub\apds-calendar-touch. Proof: tmp/calendar-touch-2-after-swipe.png, tmp/calendar-touch-3-after-drop.png (route /design/app/kitchen/ at 390x800). Note: GitHub Actions down (billing); verify CI once billing is fixed.

## Log

- 13:37 merged by Alex 44c8ea5d; deploy watched
- 13:17 ba0deaba run cancelled; someone pushed merge-main fcb827dd; waiting its CI
- 13:17 CI completed
- 13:15 orchestrator beat: CI queued on shared runner
- 13:15 released (attempt 1): deadline passed
- 13:05 rebased on main again (9af593a7), pushed ba0deaba, waiting CI
- 12:55 CI queued on self-hosted runners
- 12:49 CI pending
- 12:46 rebased on main, touch verified, waiting CI
## Retro

PR 208 rebased on main twice (#212, then #209/#210 moved it). Touch checks passed on 390x800 with CDP touch: swipe from chip scrolled MAIN 8628->8833, hold 400 ms then drag moved hs-f1 12-03 -> 12-04. npm run check, check-layers, check-i18n, tsc, vitest packages/data (290), biome, build all green. CI on self-hosted runners queued 10 to 20 min per run; first run green (3m24s job) on c8974c50. Second run on ba0deaba was cancelled when another session pushed a merge of main (fcb827dd). Alex merged #208 as 44c8ea5d at 13:17:24Z; my merge attempts had failed 'not mergeable' on the moved main. Branch deleted after MERGED, worktree removed. Deploy for 62a73e25 (main) pending at report time; 44c8ea5d deploy cancelled as superseded. WISH: taskq beat should not report OVERDUE while a CI run is queued; a shipper-side 'wait for runner' helper would save polling. Mistake: I issued one stray start_session call with a placeholder title; it was denied by the auto-mode classifier and did nothing. Proof PNGs copied to apds-parity tmp: touch-swipe-after.png, touch-hold-after-drop.png (plus the author's calendar-touch-2/3 PNGs).
