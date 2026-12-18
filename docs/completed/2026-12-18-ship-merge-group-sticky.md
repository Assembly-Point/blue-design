---
id: 2026-12-18-ship-merge-group-sticky
kind: ship
app: data
title: merge group-sticky
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-50
created: 2026-12-18T04:57:07.075Z
claimed: 2026-12-18T04:57:31.204Z
heartbeat: 2026-12-18T05:08:45.134Z
deadline: 2026-12-18T05:17:31.204Z
pr: 
completed: 2026-12-18T05:12:07.831Z
---

PR https://github.com/Assembly-Point/apds/pull/174, branch agent/group-sticky, worktree C:\Users\demersa\Documents\GitHub\apds-group-sticky. Proof: tmp/group-*.png (390 light/dark, 1280), DataTable group label sticky at 390. Route for proof: /design/demo/variant/data-table-ledger/.

## Log

## Retro

Merged PR 174 (squash, remote branch deleted after MERGED). Rebased onto origin/main (1 commit) and force-with-leased 2f607bcb->8fb8b702. Gates: biome, check.mjs, check-layers, full tsc, vitest data (217) all green; CI pass 3m11s; Deploy success. Verified 390 dark (label sticky, opaque, below header) and 1280; 390 light via DOM probe only (image hook blocked view). Live 200. Left worktree apds-group-sticky: tracked tsconfig.tsbuildinfo modified by my tsc -b (not committed). WISH: image-dedup hook blocks re-reading identical screenshots; tsc -b dirties tsconfig.tsbuildinfo.
