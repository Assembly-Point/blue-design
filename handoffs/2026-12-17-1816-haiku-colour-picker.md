# Colour picker component (port from Folding popover)

Agent: impl-2 (haiku). Task: 2026-12-17-implement-colour-picker-component-port-from-folding-popove. Branch: agent/colour-picker.

## Asked

Blue Design has no colour picker. Port Folding's popover (colorpicker-popover.ts, colorpicker-maths.ts) as a small Blue Design component.

## Plan

- [x] colorMaths.ts (hex and HSV maths, palette) and its test
- [x] ColorPicker.tsx (swatch trigger, SV area, Slider for hue, Input for hex, suggestions)
- [x] Export from index.ts, labels in catalog.ts (fr and en)
- [x] Escape closes the picker only (stopPropagation on the panel)
- [ ] Demo entry in apps/site demo (not done, budget)
- [ ] Screenshots light, dark, 390 px (not done, depends on the demo entry)

## Decisions

- Reused Slider for the hue and Input for the hex field, no new dependency.
- Recent colours and the Eyedropper from Folding are not ported (scope: area, hue, hex, suggestions).
- Remove button from Folding is not ported (no list-entry use case in Blue Design yet).

## Files touched

- packages/ui/src/ColorPicker.tsx (new)
- packages/ui/src/colorMaths.ts (new)
- packages/ui/src/colorMaths.test.ts (new)
- packages/ui/src/catalog.ts (Ui.ColorPicker.* keys, fr and en)
- packages/ui/src/index.ts (export)
- CHANGELOG.md (one line, fr and en)

## Checks

- npx vitest run packages/ui/src/colorMaths.test.ts packages/i18n: 91 passed
- npx biome check --write on the changed files: clean
- npx tsc -p tsconfig.json --noEmit: clean

## Changelog line

Blue Design has a colour picker (see CHANGELOG.md).

## Retro

Duration: about 25 min. Verified: unit tests, typecheck, biome. Not verified: visual (no demo entry, no screenshot).
Wasted time on: git worktree add failed once on a rerere-gc hook; npm ci crashed under Git Bash fork errors, a PowerShell retry worked.
Faster next time: a demo entry template per component; shot.mjs target page for new components.
Perfect? no. Follow-up: add the demo entry and screenshots before the ship task is merged.
WISH: a worktree helper that retries git worktree add and runs npm ci in PowerShell.
WISH: a demo catalog file where a new component registers its example in one line.
