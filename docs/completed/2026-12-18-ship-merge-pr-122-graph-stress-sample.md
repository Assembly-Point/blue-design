---
id: 2026-12-18-ship-merge-pr-122-graph-stress-sample
kind: ship
app: node-editor
title: Merge PR 122: graph stress sample
priority: 2
budget_min: 20
attempts: 1
status: completed
agent: ship-32
created: 2026-12-18T02:51:34.509Z
claimed: 2026-12-18T03:08:33.662Z
heartbeat: 2026-12-18T03:14:33.958Z
deadline: 2026-12-18T03:28:33.662Z
pr: https://github.com/Assembly-Point/apds/pull/122
completed: 2026-12-18T03:21:30.208Z
---

PR https://github.com/Assembly-Point/apds/pull/122 (agent/stress-sample, impl-56). Route to verify after deploy: /design/demo/graph, select Stress sample 100 nodes. Merge when CI green (do not merge if red; rebase own branch if main moved). Before/after pan: 16.67 ms mean both sizes, no code change in NodeEditor.tsx, so no culling. Screenshots in worktree tmp/ (not committed).

## Log

- 03:14 re-merged main (clean), checks green, pushed; watching CI
- 03:13 visual proof OK (100 nodes at 1280 + 390 light/dark); server stopped; waiting CI on 6a8aeb5
- 03:09 pushed merge; building for visual proof
- 03:09 merged origin/main clean; vitest 145/145, check, layers green; biome+tsc next
- 03:08 started: fetch + merge origin/main
- 03:07 released (attempt 1): Not merged. CI was red on 277957c (biome: CHANGELOG.md blank line; fixed). Rebased onto origin/main by merge (no force), pushed agent/stress-sample 311e0b2 (fast-forward). Local checks green: vitest demo+charts 145/145, check.mjs, check-layers, tsc exit 0, biome clean. CI run 50213738073 (manual dispatch, sha 311e0b2) still running when gh API hit HTTP 403 rate limit (user 4276275), so its result is unknown. Screens 1280x900 and 390x800 at /design/demo/graph (100 nodes selected) show 100 nodes render; phone light is OK; phone dark shot taken but could not be viewed (image dedup). Pre-existing: phone name/toolbar row overflows at 390 px (not from this PR). Next: when gh is available, check run 50213738073, squash-merge PR 122 (no --delete-branch), delete branch, remove worktree ..\apds-stress-sample, verify Deploy and 390 bottom sheet.
- 03:03 gh
- 03:00 CI run 50213738073 in progress; local tests/check/tsc green; screenshots ok
- 02:59 rebased on main (merge, no force), changelog biome fix pushed; running checks
- 02:55 CI red: biome lint (CHANGELOG blank line, shot.mjs innerText). Rebasing on origin/main
## Retro

Merged PR 122 by squash after two main moves; main merged clean both times (no conflicts). Checks green: vitest 145/145, check, check-layers, biome, tsc; CI check pass 1m44s. Visual proof: 100 nodes render at 1280 and 390, light and dark; phone toolbar overflow is pre-existing. Deploy NOT verified: gh API 403 rate limit from 03:18 on, 60s retries failed. Worktree removed, remote branch deleted. WISH: a gh-free deploy check (curl /design/api/build for the sha) so rate limits do not block the live check.
