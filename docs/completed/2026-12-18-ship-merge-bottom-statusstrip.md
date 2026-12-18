---
id: 2026-12-18-ship-merge-bottom-statusstrip
kind: ship
app: shell
title: merge bottom-statusstrip
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-55
created: 2026-12-18T05:21:29.353Z
claimed: 2026-12-18T05:22:32.087Z
heartbeat: 2026-12-18T05:31:56.640Z
deadline: 2026-12-18T05:42:32.087Z
pr: 
completed: 2026-12-18T05:49:52.353Z
---

PR https://github.com/Assembly-Point/apds/pull/180, branch agent/status-strip, worktree C:\Users\demersa\Documents\GitHub\apds-status-strip

## Log

## Retro

PR #180 squash-merged (516dec6d rebased on origin/main, CI success 2m28s, check pass). Verified: check.mjs, check-layers, check-i18n, tsc (exit 0), vitest 7/7, biome, build. Proof: fake-API proxy (running vs none) at 1280/390 light/dark + fr popup; none state matches main footer; live 390 dark footer ok. 404s: local static serve only /design/api/auth/me and /design/api/health (expected); live net401 clean. Deploy: #180 Deploy queued 14+ min behind the deploy concurrency group, then superseded by newer main pushes (cancelled runs 50232284456 et al); live /design/app/operations 200 and main contains #180. WISH: footer status text crops to 'Not respond...' when the job pill is present at 390 (text must wrap, not crop), not fixed. WISH: Deploy queue superseding means #180 has no own green Deploy; the proof script should report which Deploy carried it.
