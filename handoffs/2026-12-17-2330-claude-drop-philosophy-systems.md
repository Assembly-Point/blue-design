# Drop Philosophy and Systems pages

## Asked

Remove the Philosophy page (corny), show components on the Components page, fold Systems into the Roadmap (progress bars).

## Plan

- [x] Remove Philosophy page and route, / now shows Elements
- [x] Remove Systems page; SystemsProgress shown on /roadmap under Progress
- [x] Nav, routes.mjs, redirects (/philosophy -> /elements, /systems -> /roadmap)

## Decisions

- Home is Elements (first layer). Components page already hosts the live gallery; its roadmap rows were dropped (tracking is on the Roadmap).
- Unused i18n keys for the two pages left in place.

## Files touched

pages.tsx, SystemsPage.tsx, Roadmap.tsx, router.tsx, nav.tsx, scripts/routes.mjs, CHANGELOG.md

## Changelog line

Added.

## Retro

Duration: short. Verified how: build + browser check of /roadmap. Wasted time on: local main was stale, used a worktree. Perfect? yes. Follow-up: none.
