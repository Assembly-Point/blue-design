# APDS hover and press states (sliders, checkboxes)

## Asked

Add missing hover and press states in APDS per the audits, respecting reduced motion (project thread "Add hover and press states in APDS").

## Plan

- [x] Read audit doc and handoffs; find components with no hover or press state
- [x] Slider thumb hover and press colour (theme.css), fade only without reduced motion
- [x] Checkbox hover, press and checked/indeterminate colours (Checkbox.tsx)
- [x] npm run check (lint, typecheck, 320 test files, 2018 tests, scripts)
- [x] Built CSS checked for emitted rules; hover tint and checked hover measured in Chromium; slider press screenshot
- [x] Changelog line, commit, push to main

## Decisions

- Colour only, never size: the thumb and checkbox box keep their dimensions.
- Checkbox uses `not-checked:` / `not-indeterminate:` so the hover tint does not override the accent fill.
- Button, menu rows, tabs, switch and pearl already had hover and press states; Input and Textarea get hover only (focus is their press feedback).
- Remaining gaps not done here: Dropdown trigger, Lightbox, Alert (no hover needed for an alert), Pager (uses Button, covered).

## Files touched

- packages/ui/src/theme.css
- packages/ui/src/Checkbox.tsx
- CHANGELOG.md
- handoffs/2026-12-19-2016-claude-apds-hover-press.md

## Changelog line

Sliders and checkboxes show hover and press colours; the slider thumb never changes size, and the colour fades only when reduced motion is off.
  fr: Les curseurs et les cases à cocher affichent des couleurs au survol et à l’appui ; la poignée du curseur ne change jamais de taille, et la couleur ne s’estompe que si le mouvement réduit n’est pas activé.

## Retro

Duration: about 20 min; Verified how: npm run check, built CSS grep, Chromium hover measurement on a static page using the built CSS, slider press screenshot; Wasted time on: finding a demo page with form controls (none renders at /design/components); Faster next time: test with a static page from the built CSS; Perfect? no; Follow-up: the in-app demo page was not screenshotted in light and dark mode, and the slider track was not shown in the static test.
