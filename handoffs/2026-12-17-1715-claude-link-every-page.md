# Link every page in the wiki side panel and palette

## Asked

"why isnt it linked?" (the 3D demo), then "ensure everything is linked".

## Plan

- [x] Compare router routes with nav, palette and the demo layout
- [x] Add demo pages, Tests, About subpages and Settings to the side panel
- [x] Add demo pages to the command palette
- [x] Build, screenshot, commit, push

## Decisions

- Demo pages live at /design/demo/<slug>/ (full page loads), listed once in apps/site/src/demoPages.ts.
- Did not edit apps/demo/src/Layout.tsx: another agent has it staged for deletion (demo being moved into apps/site/src/demo). Its nav still lacks issues, github, gmail, sheets, docs, 3d.

## Files touched

- apps/site/src/demoPages.ts (new), nav.tsx, Layout.tsx, i18n.ts

## Changelog line

Every demo page (including 3D), Tests, Credits, Brand, Licences and the settings pages are now in the side panel and the search palette.
fr: Toutes les pages de la démo (dont la 3D), Tests, Crédits, Marque, Licences et les réglages sont maintenant dans le panneau latéral et la recherche.

## Retro

Duration: 25 min; Verified how: build, nav test, Playwright screenshot of the built site; Wasted time on: reading a collapsed nav as missing links; Faster next time: one route list shared by nav and palette; Perfect? no; Follow-up: after the demo-into-site move lands, add the six missing links to its nav (or drop the old demo Layout) and re-check demoPages slugs.
