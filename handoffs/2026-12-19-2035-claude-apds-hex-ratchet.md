# Add APDS colour tokens and contrast fixes

## Asked
Alex (standing auth, 2026-12-19) and the coordinator: contrast fixes first, then migrate hard-coded hex to tokens (leave intentional palettes), push to main, one-line report.

## Plan
- [x] Attach Assembly-Point/apds and clone it
- [x] Hex ratchet (scripts/check-hex.mjs, baseline scripts/hex-baseline.json), wired into npm run check
- [x] Contrast: axe colour-contrast scan of all 89 routes, light and dark, with local Chrome. 193 failures down to 10, all on /design/comparisons (other libraries' own colours, exempt in e2e/a11y.spec.ts)
- [x] Badge, Prompt, JobPipeline, WatchedFolder: text-ok-ink, text-warn-ink, text-bad-ink (new tokens --ap-ok-ink, --ap-warn-ink, --ap-danger-ink)
- [x] Builder chrome: old --ap-fg/--ap-panel/--ap-line names did not exist, so the dark fallbacks always applied. Mapped to real tokens.
- [x] Calendar outside-month days: opacity-40 replaced with text-mute
- [ ] Remaining hard-coded hex (391 in shipped src). Many are intentional palettes (particles, 3D, swatches, demos)
- [ ] a11y items from the audit (debate live region, undo toast, inert dialogs): not started

## Decisions
- Ratchet counts shipped src only (no tests, demos, galleries, token files). Lower the baseline when it drops.
- Contrast scan is run by hand, not in CI: Playwright's browser download is blocked here, so it used /usr/bin/google-chrome with axe-core.

## Files touched
- packages/tokens/src/tokens.css, packages/ui/src/theme.css, packages/ui/src/Badge.tsx, packages/ui/src/Prompt.tsx
- packages/data/src/WatchedFolder.tsx, packages/data/src/JobPipeline.tsx, packages/data/src/Calendar.tsx
- apps/builder/src/styles.css
- packages/shell/src/shell.css, packages/systems/src/profile/Profile.tsx
- scripts/check-hex.mjs, scripts/hex-baseline.json, package.json

## Retro
Verified: npm run check passes (lint, types, 2271 tests, package size). Axe scan before and after, both schemes, 89 routes at 1280 wide only. Not run: phone width, visual look of the badges and builder.
Follow-up: the comparisons page contrast is exempt by design. Remaining hex and a11y items above.

## Update 2026-12-19 21:15
- [x] Builder drop-target and resize-handle colours use tokens (baseline 385)
- Left as literals on purpose: palettes (particles, pearl, spinners, 3D, colour swatches, brand marks, look-alike demos), canvas and SVG export strings (cannot read CSS variables), and the designed-page palette in apps/builder/src/tokens.ts.
