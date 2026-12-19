# Try every page and fix what looks broken

## Asked

"Now do the same for blue design (apds) project, looking at it and fixing it" (same as the Blue List pass: try the app, find problems, fix them).

## Plan

- [x] open all 89 pages at 390 and 1280 px, light and dark, English and French
- [x] menus, palette, dialogs, notifications, builder
- [x] fix, look again, tests, changelog

## Decisions

- Icon-only Button drops the text padding instead of overriding it: cn() does not resolve Tailwind conflicts.
- Daily automations keep their last run in storage (apds.automations.lastRuns); interval rules still restart with the page.
- A save place starts as idle, so the status never claims a copy that does not exist.
- main is positioned, so hidden labels in a wide table cannot widen the phone page.
- The /section/screens static page had no route (it served "page does not exist"): removed.

## Files touched

- packages/ui (Button, ChessBoard, SidePanel, effects.css), packages/tokens/src/tokens.css, packages/shell (shell.css, variants), packages/commands/src/PaletteParts.tsx, packages/automations, packages/systems/src/save, packages/data (FacetBar, Inspector), apps/site (Layout, LensButton, KeyboardInput), apps/builder (Canvas, styles.css), scripts/routes.mjs

## Changelog line

Seven lines at the top of CHANGELOG.md.

## Retro

Duration: 35 min; Verified how: screenshots of every page before and after, unit tests; Wasted time on: crawling the dev server (it crashed the browser, the built site is fast); Faster next time: build, then node scripts/serve-dist.mjs dist 5188; Perfect? no; Follow-up: on a phone, a table with ten filters pushes its rows far down (see OPEN.md)
