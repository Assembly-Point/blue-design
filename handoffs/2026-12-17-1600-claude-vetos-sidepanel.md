# Vetos left panel uses SidePanel

## Asked

Replace the hand-made resizable left panel in Vetos with the shared SidePanel.

## Plan

- [x] id "vetos": All, then a section per layer holding its components, with decided/total counts
- [x] fr/en labels in apps/vetos/src/i18n.ts
- [x] phone drawer: menu button in the top bar, backdrop, Escape and widening close it
- [x] tsc and biome clean on Vetos files; checked in the browser at desktop and 375 px

## Decisions

- Leaves render as buttons (renderLink) that set `component` in the URL state; URLs unchanged.
- Panel shown only on the Review (gallery) tab, as before.

## Files touched

apps/vetos/src/App.tsx, i18n.ts, styles.css

## Changelog line

Added.

## Retro

Duration: long (shared tree kept breaking the dev server). Verified how: browser, desktop and 375 px. Perfect? yes. Follow-up: none.
