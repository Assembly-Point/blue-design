# Aero wave: button press effect follows the skin

## Asked

"Make the effect that happens when we click on the button (the wave effect) depend on the theme. It should happen on a retro, Windows Aero style theme."

## Plan

- [x] Add a `--ap-ripple` token (`soft` default, `wave` on glass and retro) and `--ap-ripple-color`
- [x] ripple.ts reads the token per press: `wave` = bouncing Aero rings with a trailing wave, `soft` = one calm fade
- [x] effects.css styles both looks
- [x] Test the style choice, look at it in a browser (glass, retro, default; light and dark; phone)
- [x] Changelog line, push branch

## Decisions

- Ambiguous "retro, like Aero": glass is the Aero look (translucent, blur, cyan), retro is the Win9x bevel. Both get the wave; all other skins get the soft fade.
- Reduced motion still draws nothing.

## Files touched

- packages/tokens/src/tokens.css, skins.css
- packages/ui/src/ripple.ts, effects.css, ripple.test.ts
- CHANGELOG.md

## Changelog line

The button press wave now belongs to the Aero-style skins (Glass and Retro bevel); other skins get a calm single fade.
  fr: L'onde au clic des boutons est réservée aux thèmes de style Aero (Verre et Biseau rétro); les autres thèmes ont un fondu doux.

## Retro

Duration: ~20 min; Verified how: vitest packages/ui (99 pass), tsc clean, biome, npm run check (lint, typecheck, 1165 tests, guard scripts) green after rebasing on main; Chromium screenshots of glass, retro, default in light and dark mid-press, plus a 390 px touch tap (wave on glass and retro, soft on default, no sideways overflow); Wasted time on: demo route redirects to onboarding, so the first screenshots hit the wrong page; Faster next time: set localStorage apds.onboarding.v1 = {"done":true} before opening /design/demo; Perfect? no; Follow-up: judge the feel live (timing, strength) and say if Retro should get a chunkier stepped wave.
