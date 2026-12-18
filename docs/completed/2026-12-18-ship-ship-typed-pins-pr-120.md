---
id: 2026-12-18-ship-ship-typed-pins-pr-120
kind: ship
app: node-editor
title: Ship typed pins PR 120
priority: 2
budget_min: 20
attempts: 0
status: completed
agent: ship-27
created: 2026-12-18T02:43:27.395Z
claimed: 2026-12-18T02:45:58.766Z
heartbeat: 2026-12-18T02:52:59.678Z
deadline: 2026-12-18T03:05:58.766Z
pr: https://github.com/Assembly-Point/apds/pull/120
completed: 2026-12-18T02:55:47.423Z
---

# Ship typed pins PR

PR: https://github.com/Assembly-Point/apds/pull/120 (branch agent/typed-pins, worktree C:/Users/demersa/Documents/GitHub/apds-typed-pins).
Route to verify live: /design/demo/graph (1280 light and dark, 390). Proof PNGs: apds-typed-pins/tmp/typed-pins-*.png.
Known gap: refused-wire pill text is small at 1280 in screenshots; verify on the live site.
Rebase onto origin/main before merge (NodeEditor.tsx shared with #112), then npm install, then merge when CI is green.

## Log

- 02:52 PR
- 02:49 390
- 02:49 pushed
- 02:46 merged origin/main into branch (no force push)
## Retro

Merged PR 120 squash after merging origin/main (no force push). CI green in 2m20s. Local: vitest 142 pass, check and check-layers ok, tsc ok, biome clean. Screens 1280 and 390 light and dark: pins and legend visible; refusal pill not triggered (needs a drag), not verified. Deploy of 120 cancelled by newer pushes; newest Deploy 50213118523 pending at report time. WISH: shot.mjs flag to trigger a refusal; ship step that waits on the newest Deploy only.
