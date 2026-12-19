# Script-driven motion follows the in-app motion setting

## Asked

APDS swarm (Alex, 2026-12-19), backlog item M1: ripple and FLIP ignore the in-app reduce-motion setting.

## Plan

- [x] One helper, `motionReduced()` (packages/ui/src/motionPref.ts): OS setting, `data-motion="reduce"` (Appearance), `data-perf-motion="off"` (economy)
- [x] Use it in every script effect: ripple, useFlip, particles, cursor, ListeningOrb, Outline, ForceGraph
- [x] `useReducedMotion` watches the `<html>` attributes too (3D Scene, motion banner)
- [x] Motion banner copy no longer says the setting is only on the device

## Decisions

- Balanced mode (`data-perf-motion="reduced"`) only shortens CSS durations; script effects keep running there, as the adaptive CSS intends.
- `prefersReducedMotion` (particleEngine) stays as an alias so no caller breaks.

## Files touched

- packages/ui/src/motionPref.ts, motionPref.test.tsx, useReducedMotion.ts, particleEngine.ts, ripple.ts, useFlip.ts, cursor.ts, ListeningOrb.tsx, Outline.tsx, index.ts
- packages/charts/src/ForceGraph.tsx; apps/site/src/MotionRequiredBanner.tsx, catalog.landing.ts; CHANGELOG.md

## Changelog line

Reduce motion in Appearance (or economy mode) now also stops button ripples, list reorder slides, particles and the moving graph layout, not only CSS animations.
  fr: Réduire le mouvement dans Apparence (ou le mode économie) arrête maintenant aussi les ondulations des boutons, les glissements de listes, les particules et la mise en page animée des graphes, pas seulement les animations CSS.

## Retro

Duration: 20 min; Verified how: vitest ui, charts, three, site (801 passed, 3 new tests), tsc, check-layers, check.mjs; Wasted time on: nothing; Faster next time: grep every matchMedia call first; Perfect? yes; Follow-up: none. A native speaker may check the new French banner text.
