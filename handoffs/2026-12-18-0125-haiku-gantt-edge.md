# Gantt phone timeline right-edge scroll cue
## Asked
Task gantt-phone-timeline-right-edge-scroll (impl-102): show that the Gantt timeline scrolls sideways on phones (right-edge fade, sticky ruler, colour-only hover).

## Plan
- [x] Read Gantt.tsx: a right-edge `Fade` already exists (`data-cue="end"`), ruler already sticky
- [x] Before shots of live /design/app/kitchen/#schedule at 390 light and dark
- [x] Found gap: `cue` re-read only on scroll and scroller resize, not when zoom/filter/section changes content width
- [x] Fix: re-read the cue after every commit (value-equal guard), test added
- [x] Vitest, biome, check.mjs, check-layers, check-i18n, tsc
- [x] After shots 390 light, dark, fr (local build 5620), looked at them

## Decisions
- The live site already showed a fade in this view; the fix is the stale-state bug, not a new visual. Visual result at load is unchanged.

## Files touched
- packages/data/src/Gantt.tsx
- packages/data/src/Gantt.test.tsx
- CHANGELOG.md

## Changelog line
The Gantt's right-edge fade on phones now updates when zoom, filters or collapsed sections change the timeline width, so it shows only while columns are actually hidden.
  fr: Sur téléphone, le dégradé du bord droit du Gantt se met à jour quand le zoom, les filtres ou les sections repliées changent la largeur de la frise, et n’apparaît que lorsque des colonnes sont masquées.

## Retro
Duration: ~25 min; Verified how: vitest (26 pass, new test covers narrowing without scroll), before/after PNGs 390 light/dark/fr; Wasted time on: bash backslash mangling of taskq path; Faster next time: check existing code before trusting the task's "missing" premise; Perfect? no (no visible diff at load, the test is the proof); Follow-up: none.
