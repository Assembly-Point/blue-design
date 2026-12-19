# Add APDS colour tokens and contrast fixes (first slice)

## Asked
Alex (standing auth, 2026-12-19): replace hard-coded colours with APDS tokens, contrast fixes, a11y, push to main, npm run check first.

## Plan
- [x] Attach Assembly-Point/apds and clone it
- [x] Add a hard-coded hex ratchet (scripts/check-hex.mjs, baseline in scripts/hex-baseline.json), wired into npm run check
- [x] Replace two colour literals with tokens (shell mask, Profile swatch text)
- [ ] Replace the rest of the hex literals (baseline 398 in shipped source, not 202; many are intentional data: particle presets, 3D, colour pickers, demos)
- [ ] Contrast fixes from the audit (not started)
- [ ] a11y items (not started)

## Decisions
- Ratchet counts only shipped src (no tests, demos, galleries, token files). Lower the baseline when it drops.
- Intentional palettes (particle presets, 3D, colour swatches that are user data) stay literal for now.

## Files touched
- packages/shell/src/shell.css
- packages/systems/src/profile/Profile.tsx
- scripts/check-hex.mjs, scripts/hex-baseline.json, package.json

## Retro
Verified: npm run check passed (lint, typecheck, 2271 tests, package size). Not verified visually.
Follow-up: the rest of the token migration and the contrast/a11y items remain.
