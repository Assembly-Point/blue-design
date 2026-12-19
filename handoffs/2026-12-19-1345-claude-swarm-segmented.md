# Swarm iteration 2: SegmentedControl

## Asked

Alex: Blue Design swarm, keep improving. Agent 03 ranked a segmented control as a top gap: the analytics dashboard has five period pickers (1w/1m/1y/5y/all) and Blue Design had three private copies (ThemePicker, LanguageSwitcher, adaptive ModeSwitch).

## Plan

- [x] `SegmentedControl` in packages/ui: radio group, one tab stop, arrows/Home/End choose and skip disabled, controlled value, sm/md, 44 px on touch
- [x] Tests: packages/ui/src/SegmentedControl.test.tsx (keys, disabled, tab stop, nextEnabled)
- [x] LanguageSwitcher "segmented" uses it; onboarding shows both languages with it
- [x] Components page entry with a harvest-period demo
- [x] Built and checked: components page and /design/onboarding at 1280 and 390, light and dark; clicking EN/FR switches the page language

## Decisions

- Radio group semantics (aria-checked), not aria-pressed buttons: it is a single choice, and arrows choose like native radios.
- ThemePicker (tokens, layer 0) cannot import ui (layer 1); it keeps its copy until the React parts of tokens move to ui (backlog X2).

## Files touched

- packages/ui/src/SegmentedControl.tsx, SegmentedControl.test.tsx, index.ts, LanguageSwitcher.tsx
- apps/site/src/gallery/docs.navigation.tsx, apps/site/src/Onboarding.tsx

## Changelog line

New segmented control for picking one option among a few (a chart period, a unit); the welcome screen now shows both languages side by side.
  fr: Nouveau sélecteur segmenté pour choisir une option parmi quelques-unes (une période de graphique, une unité); l’écran d’accueil affiche maintenant les deux langues côte à côte.

## Retro

Duration: 20 min; Verified how: vitest ui (217), tsc, check.mjs, build, Playwright screenshots; Wasted time on: LazyMount demo needed a real scroll in Playwright; Faster next time: wheel-scroll after scrollIntoView; Perfect? no; Follow-up: adopt in adaptive ModeSwitch and the dashboard period pickers.
