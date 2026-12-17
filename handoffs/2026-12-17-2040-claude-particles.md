# Particles system

## Asked

Add a reusable Particles system: full screen and localized. Expand the Magic page sparkle button into a full system for every occasion.

## Plan

- [x] Canvas engine (one loop, shapes, quality guard, reduced motion)
- [x] Nine presets: sparkle, confetti, fireworks, snow, embers, bubbles, hearts, stardust, fireflies
- [x] `<Particles>` component (local or fullscreen, ref.burst, active, follow) and `particles` API
- [x] sparkleBurst now uses the engine; Magic page demo
- [x] Check in browser

## Decisions

- Files named particleEngine/particlePresets/particleApi: `particles.ts` clashes with `Particles.tsx` on Windows (case-insensitive).
- Quality drops itself after sustained slow frames; `setParticleQuality(n)` lets adaptive mode drive it (not wired yet).

## Files touched

packages/ui/src/{particleEngine,particlePresets,particleApi,ripple,index}.ts, Particles.tsx; apps/site/src/Magic.tsx

## Changelog line

Done.

## Retro

Duration: short. Verified how: browser (local burst, local ambient, fullscreen burst). Perfect? no. Follow-up: wire adaptive economy mode to setParticleQuality.
