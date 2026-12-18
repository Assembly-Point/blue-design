---
id: 2026-12-18-implement-typed-pins-colour-and-icon-per-data-type-with-th
kind: implement
app: node-editor
title: Typed pins: colour and icon per data type, with the port error reason
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-55
created: 2026-12-18T02:10:45.848Z
claimed: 2026-12-18T02:29:48.713Z
heartbeat: 2026-12-18T02:41:17.335Z
deadline: 2026-12-18T02:59:48.713Z
pr: https://github.com/Assembly-Point/apds/pull/120
completed: 2026-12-18T02:43:27.844Z
---

# Typed pins: colour and icon per data type, with the port error reason

Source: docs/comparisons/node-rescout-3.md, gap 4 (high). Reference: Auto Subs studio (`typeColor`, `typeIcon`, `wireError` with reason text such as "Port inconnu").

APDS files: `packages/charts/src/NodeEditor.tsx` (pin rendering), `packages/charts/src/graphModel.ts` (`wirePath`, port compatibility returns a reason string today, no UI). Tokens for the type colours go in `packages/tokens/src`, one source of truth.

Do:
- Each pin gets its type colour and a small icon (text, number, audio, image, list), from tokens, light and dark.
- A connect attempt between incompatible pins shows the reason next to the pin (tooltip and inline text, no colour-only meaning).
- Wire colour follows the source pin type.

Acceptance:
- Vitest on `graphModel` reason strings for a mismatched pair (outcome: the reason is returned and matches the type names).
- Screenshot of `/design/demo/graph` at 1280 light and dark after deploy: pins show type colour and icon; a rejected connect shows the reason.
- Pin labels fr and en.

## Log

- 02:41 proof pngs taken, tsc fix, final checks
- 02:39 pill text css fix; rebuild and reshoot
- 02:36 code done: shapes, refusal pill, legend, problems reason; running biome/vitest/tsc
- 02:34 graphModel reason keys done; next catalog, shapes, legend, refusal UI
- 02:30 worktree created, reading NodeEditor and graphModel
## Retro

Did: shapes per type, legend, refusal reason (pill, tooltip, Problems row), fr/en keys, reason test. Would do differently: check CSS overrides for svg text before the first screenshot (.apc-svg text beat the attributes); avoid the heredoc python edit that hung. Refusal pill legibility at 1280 is weak in shots. WISH: a shot.mjs flag to drag a wire between two pins.
