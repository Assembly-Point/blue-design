# Port Card Studio splash mark (3D card)

Asked: port the exact Card Studio splash (animated 3D card) into the APDS SplashScreen. Thread "Port Card Studio splash, 3D and inspector".

## Plan
- [x] Compare Card Studio splash (Assembly-Point/Folding v6/index.html) with packages/ui SplashScreen
- [x] Port the 3D card geometry and keyframes as SplashMark3D (default when no logo is passed)
- [x] Biome, splash tests, typecheck
- [ ] Open PR, merge on green
- [ ] 3D display layers (PR 2), hierarchy and inspector (PR 3): not started in this PR

## Decisions
- Paint uses Card Studio's mark colours (brand), not --ap-* tokens, so the mark matches Card Studio.
- The rest of the APDS splash frame (blobs, skeleton, steps, progress) is kept; only the mark is new.
- Branch is claude/project-thread-jrwzc2 (set by the environment), not agent/<slug>.

## Files touched
- packages/ui/src/SplashMark3D.tsx, SplashMark3D.css (new)
- packages/ui/src/SplashScreen.tsx
- CHANGELOG.md
- handoffs/2026-12-18-0310-claude-splash-3d-mark.md

## Changelog line
Start-up splash shows the Card Studio mark (folding 3D card).

## Retro
- Verified how: vitest packages/ui SplashScreen (5 pass), tsc -p tsconfig.json, biome check on packages/ui/src.
- Not verified: visual look in a browser (not run).
- Perfect? no. Follow-up: take a screenshot at phone and desktop widths, light and dark.
