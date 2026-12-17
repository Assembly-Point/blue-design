# QA fixes: phone, landscape, wide screens, palette, offline list

## Asked

Fix the findings of docs/qa/qa-01..05 on the live site (palette focus, drawer, touch targets, landscape bar, wide screens, 404, status words, offline list edit/undo, URL tree, roadmap retry, quote slot, url-structure redirect).

## Plan

- [x] Palette focus, names, openCommandPalette
- [x] Drawer: Escape, outside tap, backdrop, focus trap, top bar
- [x] 44 px targets, thin landscape bar (responsive.css)
- [x] Wide: 72rem wiki, wider demo, rem root scaling
- [x] 404 page, status words, roadmap retry, quote slot, redirect
- [x] Offline list: edit, pending tooltip, validation, Undo snackbar (UndoQueue + test)

## Decisions

- Redirects live in scripts/routes.mjs and are written to dist/_redirects.
- Undo is local to the list (6 s delay before the real delete) so it works without the notification code.

## Files touched

packages/ui (CommandPalette, responsive.css), apps/site, apps/demo, site/404.html, scripts, e2e, docs/qa.

## Changelog line

In CHANGELOG.md.

## Retro

Duration: about 1 h. Verified how: built app on a private wrangler copy, 360x640, 667x375, 2560x1440. Wasted time on: other agents rebuilding dist under the server (serve a copy: tmp/wrangler-mine.jsonc). Perfect? no. Follow-up: THREE.Clock warning, toast overlap (notification work).
