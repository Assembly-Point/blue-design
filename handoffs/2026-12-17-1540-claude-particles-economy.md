# Particles follow economy mode

## Asked

Wire adaptive economy mode to the particle engine quality.

## Plan

- [x] Bridge in packages/adaptive (callback, no dependency on ui)
- [x] Mount in apps/site and apps/demo main.tsx
- [x] Test mapping

## Decisions

- full 1, balanced 0.7, economy 0.4. Mode already includes the user override (pref), so override wins.
- Apps pass `setParticleQuality` in: no cycle.

## Files touched

packages/adaptive/src/particles.ts (+test), index.ts, apps/site/src/main.tsx, apps/demo/src/main.tsx

## Changelog line

Done.

## Retro

Duration: short; Verified how: vitest packages/adaptive; Perfect? yes; Follow-up: vetos and builder apps could call it too.
