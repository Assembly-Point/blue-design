# Landing page like shadcn, particles page, magic page removed

## Asked

Alex (voice): make the landing page like shadcn/ui with live, interactable components. Remove the magic page and reuse its parts: pearl becomes a button prop, the magic outline becomes a generic outline, liquid glass becomes a theme, shimmer becomes an element, particles get their own page and fixes (streamers, balloons, fireflies tiny and blinking, bubbles, embers), the glass dialog popup becomes a theme setting, every theme blurs the page behind a popup.

## Plan

- [x] Pearl prop on Button (replaces the pearl variant)
- [x] MagicOutline -> Outline (Input prop `outline`), magic.css -> effects.css
- [x] Shimmer element
- [x] Liquid glass only in the glass skin; solid surfaces elsewhere
- [x] Popup backdrop blur already applies to every skin (theme.css), unchanged
- [x] Particles page /particles, presets fixed (blink, bubble shape)
- [x] Landing page at / (Elements stays at /elements)
- [x] Delete Magic.tsx, route, nav, i18n, roadmap demoRoute
- [x] typecheck, vitest (110 files, 692 tests), build, screenshots
- [ ] PR, merge, deploy watch

## Decisions

- Kept the glass popup look for dialogs only in the glass skin; other skins get solid popups over the same blurred backdrop.
- `/` is now the landing; the layers list moved nothing.

## Files touched

packages/ui (Button, Outline, Shimmer, Input, index, effects.css, particleEngine, presets, package.json), apps/site (Landing, Particles, Magic removed, router, nav, i18n, demo/Assistant, styles.css), scripts (routes, check-tokens, migrate-tokens), site/roadmap.json, CHANGELOG.md

## Changelog line

See CHANGELOG.md (2026-12-17).

## Retro

- Duration: one session.
- Verified how: typecheck, vitest, build, Playwright screenshots desktop and phone (landing, particles).
- Not verified: other skins visually, economy mode, fr copy, the particle look on a real phone.
- Perfect? no
- Follow-up: check each particle preset by clicking it in a browser; the Components page still has no outline/shimmer demo.
