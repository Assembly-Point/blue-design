# Side colour, radius and elevation tokens (Right audit R1, R3)

## Asked
Backport shared tokens from Who's Right: fix pink and blue contrast on light surfaces, add a radius and elevation scale.

## Plan
- [x] `--ap-side-1/2` fills (3:1 on all surfaces) and `-ink` (4.5:1), light and dark
- [x] `--ap-radius-xl`, `--ap-elevation-raised/floating/overlay`, Tailwind aliases
- [x] Contrast test over bg, surface, surface-2 in both schemes

## Decisions
- Fills are the same in both schemes (#e0559a, #4a86e8): one window satisfies 3:1 on light and dark.
- Elevation names alias the existing shadow-sm/md/lg instead of adding new values.
- Other categorical colours (amber, teal, violet, coral) are not covered: they cannot reach 3:1 on light while staying that hue; use a label or shape cue.

## Files touched
packages/tokens/src/tokens.css, tailwind.css, contrast.test.ts, CHANGELOG.md

## Retro
Duration: short. Verified how: vitest on tokens (27 passed) run from Right's checkout. Perfect? yes. Follow-up: warm light theme as a named skin (Right still ships it as an app override).
