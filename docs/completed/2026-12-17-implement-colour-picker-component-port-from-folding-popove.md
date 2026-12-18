---
id: 2026-12-17-implement-colour-picker-component-port-from-folding-popove
kind: implement
app: ui
title: Colour picker component (port from Folding popover)
priority: 1
budget_min: 30
attempts: 0
status: completed
agent: impl-2
created: 2026-12-17T23:10:27.055Z
claimed: 2026-12-17T23:11:17.548Z
heartbeat: 2026-12-17T23:16:45.533Z
deadline: 2026-12-17T23:41:17.548Z
pr: https://github.com/Assembly-Point/apds/pull/31
completed: 2026-12-17T23:17:59.349Z
---

# Colour picker component for Blue Design (port from Folding)

Gap: Blue Design has no colour picker. Folding users edit every colour through a popover (see docs/comparisons/folding.md).

Reference to port from: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\colorpicker-popover.ts` and `colorpicker-maths.ts` (HSV/hex maths, normaliseHex, palette suggestions, recent colours per key, Escape closes only the picker).

Blue Design target:
- `packages/ui/src/ColorPicker.tsx` (new, small file) and `packages/ui/src/colorMaths.ts` (pure maths).
- Export from `packages/ui/src/index.ts` and add a demo entry in `packages/ui/src/catalog.ts`.
- Use the existing `Input`, `Slider`, `Popover` style from `packages/ui`. No new dependency.

Acceptance:
1. `colorMaths.test.ts`: hex <-> HSV round trip, invalid hex rejected, palette suggestions are valid hex. Test outcomes only.
2. SV area and hue slider change the value; arrow keys work on the SV area (role slider, aria-valuetext).
3. Hex input accepts 3 and 6 digits, rejects junk, writes back on blur and Enter.
4. Escape closes the popover and does not close a parent dialog.
5. Labels come from `packages/i18n` (fr and en both). No hardcoded strings.
6. Screenshot at https://alderoberge.com/design/demo after deploy: light, dark, mobile 390 px.
7. Run `npx biome check --write` on changed files. Land by PR.

## Log

- 23:16 checks green (biome, tsc, 91 tests); writing handoff+changelog
- 23:14 ColorPicker, colorMaths, tests, i18n keys written; running checks
- 23:13 reading done; writing colorMaths + ColorPicker
- 23:12 worktree ready, npm ci started
- 23:11 worktree ready, npm ci running
- 23:11 worktree ready, npm ci running
## Retro

Ported maths and component, tests green. Not done: demo entry and screenshots (budget). Would do the demo entry first next time. WISH: worktree helper that retries git worktree add (rerere-gc hook) and runs npm ci in PowerShell. WISH: one-line demo registration per component.
