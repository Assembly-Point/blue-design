---
id: 2026-12-18-ship-merge-size-jumps
kind: ship
app: data
title: merge size-jumps
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-37
created: 2026-12-18T03:39:57.605Z
claimed: 2026-12-18T03:40:38.708Z
heartbeat: 2026-12-18T03:43:13.725Z
deadline: 2026-12-18T04:00:38.708Z
pr: 
completed: 2026-12-18T03:50:51.506Z
---

PR https://github.com/Assembly-Point/apds/pull/151, branch agent/size-jumps, worktree C:\Users\demersa\Documents\GitHub\apds-size-jumps

## Log

## Retro

PR #151 merged as a77daa75 (squash) at 03:46:15Z. CI: 1st run red only on coverage gate (52.75% < 53%); rebased onto origin/main with #150 (coverage fix), rerun green in ~2m7s. Deploy run 50219656699 success, live curl /design/demo/data/ 200. Toggle width measured 94.5 px en and 147 px fr, same in both states; PNGs in apds/tmp. Slowed by: gh pr merge tried local checkout of main (blocked by worktree apds-fr3), merge still happened remotely. WISH: gh pr merge needs --delete-branch fallback when main is checked out elsewhere; shot.mjs cannot print eval results, measurement needed a separate script.
