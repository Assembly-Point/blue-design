---
id: 2026-12-18-ship-merge-watchedfolder
kind: ship
app: phototech-queue
title: merge watchedfolder
priority: 1
budget_min: 20
attempts: 2
status: completed
agent: orch
created: 2026-12-18T02:25:26.608Z
claimed: 2026-12-18T03:16:12.281Z
heartbeat: 2026-12-18T03:16:12.281Z
deadline: 2026-12-18T03:36:12.281Z
pr: 108
completed: 2026-12-18T03:16:28.114Z
---

PR https://github.com/Assembly-Point/apds/pull/108, branch agent/watchedfolder, worktree C:\Users\demersa\Documents\GitHub\apds-watchedfolder. Proof: route https://alderoberge.com/design/demo/data/ (local build /design/demo/data), section "Watched folder" (card under Background jobs, title Watched folder). PNGs 1280 and 390, light and dark, and the running state after Scan now are in apds-watchedfolder\tmp\. Checks green locally: vitest 182, tsc, check.mjs, check-layers, build. Note: no Select exists in @blue-design/ui, so the interval uses a native select styled like Inspector.

## Log

- 03:14 released (attempt 2): PR 108 pushed (20849d8, 3 fixes). Not merged: GitHub API rate limit (HTTP 403) blocked CI status; retry merge once CI is green. Retro: i18n key shape (digit segment, leaf+parent) was the CI red; card was in DOM at DataDemo.tsx:339, screenshots missed it; path was clipped at end on 390, fixed with head/tail split.
- 02:57 released (attempt 1): PR 108 rebased on origin/main (1f69d7d), force-with-lease pushed; tests 184 pass, check, check-layers, tsc, biome clean (1 pre-existing unused-var warning on main in componentDemos.tsx). NOT merged: proof gate failed. Served build on 5191 (rename title Blue Design) renders /design/demo/data partially in scroll; the Watched folder card (h3 and Scan now button) was not found in the DOM via shot --eval, screenshots show no card, so visual proof at 390/1280 light and dark is missing. Next: check DataDemo renders WatchedFolderSample in the built bundle, fix, re-shoot.
- 02:56 pushed
- 02:52 rebased, checks green locally, pushed; building + screenshots
- 02:52 rebased onto origin/main clean; npm install next
## Retro

PR 108 merged already
