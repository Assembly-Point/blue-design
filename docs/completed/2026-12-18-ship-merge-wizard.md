---
id: 2026-12-18-ship-merge-wizard
kind: ship
app: wizard
title: merge wizard
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-24
created: 2026-12-18T02:07:58.706Z
claimed: 2026-12-18T02:26:19.890Z
heartbeat: 2026-12-18T02:29:54.740Z
deadline: 2026-12-18T02:46:19.890Z
pr: 
completed: 2026-12-18T02:41:31.447Z
---

PR https://github.com/Assembly-Point/apds/pull/100, branch agent/wizard, worktree C:\Users\demersa\Documents\GitHub\apds-wizard. Demo route: /design/demo/wizard (section: Wizard step flow, 4 steps, ?step= in URL). Proof PNGs: apds-wizard\tmp\wizard-*.png (1280/390, light/dark, step 1, error, step 3). Gallery (WizardGallery.tsx) NOT included: follow-up task needed.

## Log

## Retro

Merged PR 100 squash (CI red on CHANGELOG format, stale @apds imports fixed, phone footer wrapped to 2 rows fixed to 1). Deploy ~5 min queued behind others (concurrency cancels). WISH: shipper script that rebases, runs biome and CI in one command.
