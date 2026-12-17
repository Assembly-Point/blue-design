# One unified app: docs and demo

## Asked

Get rid of the wiki app; the demo is the docs is the demo, one app.

## Plan

- [x] Move apps/demo/src into apps/site/src/demo, routes under /demo
- [x] One Layout, nav folder "Demo", palette entries, bell and blue light filter
- [x] Remove apps/demo (vite config, package, layout); merge deps
- [x] Update build, dev, routes, footer check, vitest, e2e, launch.json
- [x] Build, tests, check, look in browser

## Decisions

- Kept every URL: demo pages stay at /design/demo/*, now inside the same SPA (no full reload between docs and demos).
- apps/site stays the one app (basepath /design); the /wiki URLs stay (agreed URL tree).

## Files touched

apps/site (router, Layout, nav, i18n, demo/), scripts/{build,dev,routes,check-footer}, vitest.config.ts, e2e/a11y.spec.ts

## Changelog line

Docs and live demos are now one app: the demos open from the side panel with the same menu, search and theme.
fr: La documentation et les démos en direct forment maintenant une seule application : les démos s'ouvrent depuis le panneau latéral, avec le même menu, la même recherche et le même thème.

## Retro

Duration: short; Verified how: build, vitest, check, browser; Wasted time on: heredoc hang; Faster next time: use Edit; Perfect? no; Follow-up: empty apps/demo folder may linger on Windows (locked by a dev server), delete it by hand.
