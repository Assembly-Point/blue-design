---
id: 2026-12-18-ship-merge-gantt-edge
kind: ship
app: gantt
title: merge gantt-edge
priority: 1
budget_min: 20
attempts: 0
status: completed
agent: ship-67
created: 2026-12-18T06:26:35.149Z
claimed: 2026-12-18T06:27:05.339Z
heartbeat: 2026-12-18T06:30:59.946Z
deadline: 2026-12-18T06:47:05.339Z
pr: https://github.com/Assembly-Point/apds/pull/197
completed: 2026-12-18T06:32:47.017Z
---

PR https://github.com/Assembly-Point/apds/pull/197, branch agent/gantt-edge, worktree C:/Users/demersa/Documents/GitHub/apds-gantt-edge. Route to check after deploy: https://alderoberge.com/design/app/kitchen/#schedule (390 px).

## Log

- 06:30 proof ok (fade on overflow, gone at end, back after zoom; light+dark); checks green; merging
- 06:27 rebase not needed (on origin/main); reviewed diff
## Retro

Verified: check/check-layers/check-i18n/tsc/vitest data (260)/biome green; CI green; fade proof on kitchen 390px light+dark via shot.mjs eval (fade on overflow, gone at scroll end, back after Mois->Jour). Rebase not needed. Took ~1 round of wait-text fixes (eval ran before lazy render). Faster next: note in shipper doc that shot.mjs --eval runs before --wait, so use --wait-text. WISH: a shot.mjs flag for pre-wait and a sequence runner that logs state per step.
