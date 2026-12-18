# Economy window full screen on phones

## Asked

Make the window that opens from the battery economy icon open full screen on mobile, because it is too small.

## Plan

- [x] Find the window: `Pop` in packages/adaptive/src/EconomyBadge.tsx (absolute popover)
- [x] Render it in a portal as a dialog (Escape, focus in and back, page scroll locked)
- [x] Phones (max-width 767px): fixed full screen, sticky top bar with title and close button
- [x] Desktop: placed next to the button on the side with more room, clamped to the viewport
- [x] Close label in fr and en catalog

## Decisions

- Portal instead of CSS `position: fixed` in place: headers with blur or transforms trap fixed children.
- Desktop keeps a popover look (no centered modal), only the placement logic changed.
- No new unit test: the change is layout; looked at it in a browser at 390 px and 1280 px, dark and light.

## Files touched

- packages/adaptive/src/EconomyBadge.tsx, adaptive.css, catalog.ts
- CHANGELOG.md

## Changelog line

The battery economy window opens full screen on phones, with a close button, and on desktop it opens next to the button and stays on screen.
  fr: La fenêtre du mode économie (icône de batterie) s’ouvre en plein écran sur téléphone, avec un bouton pour fermer, et sur ordinateur elle s’ouvre à côté du bouton sans sortir de l’écran.

## Retro

Duration: short; Verified how: tsc, vitest (adaptive, i18n), Playwright screenshots on the Vite dev server (phone and desktop, dark and light), X and Escape close; Wasted time on: the dev-only stable-mode overlay covering the top-right button; Faster next time: remove #blue-design-stable-mode in screenshot scripts; Perfect? yes; Follow-up: French "Fermer" is simple, no native check needed.
