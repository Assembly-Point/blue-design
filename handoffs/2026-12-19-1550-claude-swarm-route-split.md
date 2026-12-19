# Site loads each page on demand

## Asked

APDS swarm (Alex, 2026-12-19), backlog item P3: the site entry was one 650 KB gzip chunk, so the first visit downloaded every page.

## Plan

- [x] router.tsx: every page except the landing uses lazyRouteComponent (pages with props get a zero-prop wrapper, so they keep the preload and show no blank flash)
- [x] scripts/routes.test.mjs reads page paths across line breaks; the 31 static paths are unchanged
- [x] Build, check 12 routes and a client-side navigation in Chromium, lower the first-load budget

## Decisions

- Landing, Layout and NotFound stay in the entry: they are what a first visit needs.
- Budget lowered to about 5% over the new size, so the gain cannot silently erode.

## Files touched

- apps/site/src/router.tsx, scripts/routes.test.mjs, scripts/bundle-budget.json, CHANGELOG.md

## Changelog line

The Blue Design site opens faster: the first visit downloads 430 KB of script instead of 650 KB, and other pages load when you open them.
  fr: Le site Blue Design s’ouvre plus vite : la première visite télécharge 430 Ko de script au lieu de 650 Ko, et les autres pages se chargent quand on les ouvre.

## Retro

Duration: 20 min; Verified how: build, check-bundle (650 to 430 KB), 12 routes loaded directly plus landing to Components by link with no page errors, vitest site and scripts, tsc, check.mjs, biome; Wasted time on: routes.test regex assumed one-line page() calls; Faster next time: run scripts tests after router edits; Perfect? yes; Follow-up: inspect what the 420 KB entry still holds (Layout and its imports) for the next cut.
