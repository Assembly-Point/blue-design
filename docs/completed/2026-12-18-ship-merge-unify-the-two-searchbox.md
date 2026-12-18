---
id: 2026-12-18-ship-merge-unify-the-two-searchbox
kind: ship
app: data
title: merge unify-the-two-searchbox
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-71
created: 2026-12-18T06:40:00.901Z
claimed: 2026-12-18T06:40:51.203Z
heartbeat: 2026-12-18T07:06:12.721Z
deadline: 2026-12-18T07:00:51.203Z
pr: 
completed: 2026-12-18T07:06:20.167Z
---

PR https://github.com/Assembly-Point/apds/pull/203, branch agent/searchbox, worktree C:\Users\demersa\Documents\GitHub\apds-searchbox. Proof: kitchen /design/app/kitchen (pie recipes table toolbar) 1280/390 light/dark in tmp/.

## Log

## Retro

Merged PR 203 (squash), branch deleted after MERGED. Fixes on branch: scoped the native search cancel hide to SearchBox (data-search-box) because the global rule removed the native clear from 9 other type=search fields; biome-formatted CHANGELOG heading (CI lint red). Checks: check.mjs, check-layers, check-i18n, tsc, vitest commands+data (364 pass), biome all green; CI green on e4ca0caf. Visual: kitchen 1280/390 light+dark, fr, photos, variants, live 390 shot in tmp/. Ctrl+K and / do not focus table search (same on live; Ctrl+K opens palette only; no / binding exists). Escape does not clear table search (also absent before). WT: Deploy runs for 94060... cancelled by newer main pushes; newest 50244335866 still pending at 07:07 UTC. Timing: CI 2m39s, Deploy queued 7+ min. WISH: Deploy concurrency cancels in-flight deploys, so the merge commit is only live once the latest run finishes.
