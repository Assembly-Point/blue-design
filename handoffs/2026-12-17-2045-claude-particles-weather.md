# Particles: weather presets

## Asked

Add rain, shootingStars, aurora, dust, lightning presets in packages/ui/src/particlePresetsWeather.ts.

## Plan

- [x] New file with five PresetDef (burst + ambient)
- [x] Add to ParticlePreset union and spread into PRESETS (type-only import back, no cycle at runtime)
- [x] Check each in /design/magic and tune density and colours
- [x] Biome, changelog

## Decisions

- Lightning bolt is drawn from short-lived dots (streak segments would drift with their velocity).
- Shooting star tail is stacked fading streaks behind a glow head; engine untouched.

## Files touched

packages/ui/src/particlePresetsWeather.ts, packages/ui/src/particlePresets.ts (import, union, spread), CHANGELOG.md

## Changelog line

Particles: five nature presets.

## Retro

Duration: ~25 min. Verified how: browser on /design/magic, each preset. Wasted time on: density tuning (rain, aurora). Faster next time: start dense. Perfect? yes. Follow-up: none.
