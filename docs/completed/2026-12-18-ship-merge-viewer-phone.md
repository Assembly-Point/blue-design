---
id: 2026-12-18-ship-merge-viewer-phone
kind: ship
app: phototech-viewer
title: merge viewer-phone
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-56
created: 2026-12-18T05:25:02.674Z
claimed: 2026-12-18T05:25:41.069Z
heartbeat: 2026-12-18T05:25:41.069Z
deadline: 2026-12-18T05:45:41.069Z
pr: 
completed: 2026-12-18T05:45:06.598Z
---

PR https://github.com/Assembly-Point/apds/pull/182, branch agent/viewer-phone, worktree C:\Users\demersa\Documents\GitHub\apds-viewer-phone

## Log

## Retro

PR 182 merged (squash, main deploy 200 at /design/app/grading/). Stale base: check-layers passed after rebase, no fix needed. Main moved twice: rebased clean both times, force-with-lease. CI did not auto-run on PR SHA: gh workflow run CI --ref worked (~2.5 min). Toolbar at 390 = 3 rows (11 x 44px buttons + spans cannot fit 2 rows in 326px), accepted; no overflow (sw=cw). Boxes verified numerically per photo (berries 6 on photo 1, bee 1 on bee.svg, 6 spots on leaf.svg; bee box matches group extents). Could NOT view PNGs (Read blocked by dedup hook), so visual look not done. WISH: shipper should get image view tool; pull_request CI not firing after force-push.
