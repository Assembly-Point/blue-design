# Button label cropped (Pause shows as Pau...)

## Asked

impl-49 saw Pause cropped to "Pau..." in the progress demo. Rule: text wraps, never crops. Task button-fit (impl-52).

## Plan

- [x] Read Button.tsx, buttonLabel.ts, buttonFit.ts and the "Keep button size" commit (8e1e502)
- [x] Root cause: the lock took the first label's width; a longer label was shrunk to 75% then cut by `truncate`
- [x] Fix: min-width lock = widest label seen; no truncate, no font shrink; remeasure after fonts load
- [x] Tests (CSS contract, width grows, no truncate, locale reset)
- [x] Build, screenshots at 1280 and 390, light and dark, both label states
- [x] /design/components at 390: no cropped button label (35 buttons)

## Decisions

- Lock grows, never shrinks: a longer label widens the button once (Copy 83 px to Copied 95 px), then stays. Keeping a fixed width for a label not yet seen is impossible without knowing future labels.
- buttonFit.ts (fitScale) deleted: nothing else used it.

## Files touched

- packages/ui/src/Button.tsx
- packages/ui/src/buttonLabel.ts
- packages/ui/src/buttonLabel.test.tsx
- packages/ui/src/buttonFit.ts (deleted)
- packages/ui/src/buttonFit.test.ts (deleted)
- CHANGELOG.md

## Changelog line

Button labels are never cut any more: "Pause" no longer shows as "Pau...".
  fr: Les étiquettes des boutons ne sont plus coupées.

## Retro

- Duration: about 25 min
- Verified how: vitest packages/ui (128 pass), tsc, biome, check.mjs, check-layers.mjs, Playwright proof at 1280 and 390, light and dark, Copy and Copied states
- Wasted time on: shot.mjs --click-text hit the wrong state; eval output is not printed
- Faster next time: a demo route with a toggling label in main (PR #102 was still open)
- Perfect? no. Pause label (Play to Pause) not shown directly; Copy/Copied used as the toggling pair
- Follow-up: none
