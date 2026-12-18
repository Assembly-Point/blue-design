---
id: 2026-12-18-implement-colour-picker-eyedropper-and-recent-colours
kind: implement
app: colorpicker
title: Colour picker: eyedropper and recent colours
priority: 2
budget_min: 30
attempts: 0
status: completed
agent: impl-65
created: 2026-12-18T01:54:00.616Z
claimed: 2026-12-18T03:16:58.813Z
heartbeat: 2026-12-18T03:25:22.849Z
deadline: 2026-12-18T03:46:58.813Z
pr: https://github.com/Assembly-Point/apds/pull/140
completed: 2026-12-18T03:25:34.422Z
---

# Colour picker: eyedropper and recent colours

Gap (med): APDS `ColorPicker` covers SV area, hue, hex and suggestions, but has no eyedropper and no recent colours. Folding's popover has both.

APDS files to change: `packages/ui/src/ColorPicker.tsx` (251 lines, split a helper file if it passes 400), `packages/ui/src/colorMaths.ts`, tests next to them.
Reference to port from: `C:\Users\demersa\Documents\GitHub\Folding\v6\src\ui\colorpicker-popover.ts` (recents and eyedropper parts).

Acceptance:
1. Unit test: picking a colour pushes it to a recents list of max 8, no duplicates, most recent first, persisted per id via the existing storage helper.
2. Unit test: the eyedropper button is hidden when `EyeDropper` is unavailable (feature detection), and calls `onChange` with the picked hex when it is.
3. Escape still closes only the popover (existing test must keep passing).
4. Screenshot at `https://alderoberge.com/design/demo/` colour section, 390 px and 1280 px, light and dark, saved to tmp/parity.
Icons on every button. Labels via i18n keys (fr and en).

## Log

- 03:25 committed and pushed agent/color-eyedropper; opening PR
- 03:24 proof PNGs taken (4) and viewed; writing changelog, handoff, commit
- 03:23 demo section added to Showcase, tsc ok; building for proof
- 03:22 biome+tests green, tsc fixing; next: demo route + build + shots
- 03:20 tests pass (11); running biome, check, tsc
- 03:20 code + tests written, running vitest
- 03:18 read picker, storage registerKey prefix API; writing colorRecents.ts, eyeDropper.ts, component edits
- 03:17 worktree made, npm ci running, reading ColorPicker
## Retro

Would scout for a demo route first: ColorPicker had no demo at all, so the proof gate forced a new Showcase section. Recents row not screenshotted after a pick (only the popover). WISH: a shot.mjs --click-sequence flag (click swatch, then screenshot) so interaction proof is one command; a list of components with no demo route in the comparison file.
