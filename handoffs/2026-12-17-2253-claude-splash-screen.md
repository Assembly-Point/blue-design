# Splash screen component from Card Studio

## Asked

Alex (voice, 2026-12-17): create a new component called the splash screen, reusing the exact splash screen from Card Studio. It is animated and shows what is happening behind the scenes.

## Plan

- [x] Find the Card Studio splash (repo Assembly-Point/Cards, `src/index.html`)
- [x] Port it to `packages/ui/src/SplashScreen.tsx` and `SplashScreen.css`, colours from `--ap-*` tokens
- [x] Steps prop shows real loading steps (Card Studio's own splash has none; its steps live in the desktop launcher)
- [x] Export from `@blue-design/ui`, add to the ui card on the Components gallery
- [x] Tests for outcomes (steps, progress value, retry callback)
- [ ] Look at it rendered (light and dark, phone and desktop width)

## Decisions

- Card Studio's splash is a static shell (sweep bar, fixed "Opening your booklets…" line). It shows no steps. The steps in Card Studio come from its launcher (`src/launcher/run.ps1`), so `steps` is a new prop, not a copy.
- Colours use Blue Design tokens instead of Card Studio's hard-coded hex values, so every skin and light/dark mode works.
- Every visible string comes in as a prop; the component ships no French or English text of its own.

## Files touched

- packages/ui/src/SplashScreen.tsx (new)
- packages/ui/src/SplashScreen.css (new)
- packages/ui/src/SplashScreen.test.tsx (new)
- packages/ui/src/index.ts
- apps/site/src/ComponentGallery.tsx
- CHANGELOG.md

## Changelog line

- New splash screen component (`SplashScreen`) from Card Studio, with a list of loading steps and their state, a progress bar, and a retry hint when the app starts slowly.
  fr: Nouveau composant d’écran de démarrage (`SplashScreen`) venu de Card Studio, avec la liste des étapes de chargement et leur état, une barre de progression, et un bouton de reprise si le démarrage est lent.

## Retro

Duration: ~15 min; Verified how: vitest (5 tests), tsc --noEmit, biome check; Wasted time on: nothing material; Faster next time: n/a; Perfect? no (not yet looked at rendered); Follow-up: visual check in the demo.
