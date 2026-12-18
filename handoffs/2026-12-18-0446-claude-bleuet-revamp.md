# Bleuet revamp: the whole site becomes a blueberry farm tool

## Asked

"Completely revamp the whole app to be about growing blueberries. The 3d demos must show blueberries, the tables must be about baking blueberry pies. Fix the left menu. Make the app a meta thing about 1. displaying all components of the design system 2. at the same time showing it in action. Make it feel very real. Start 10 sonnet agents." Then: the project is meta (a blueberry tool built with the design system), add a dogfooding joke (dog fed blueberries) in the kanban and docs, and "MERGE ALL NOW".

## Plan

- [x] Foundation: one farm (apps/site/src/farm/domain.ts), the design lens (xray.tsx), brief in docs/working/bleuet-revamp.md (PR 147).
- [x] Ten Sonnet agents, one area each: menu and routes, home and share cards, lens and Components page, 3D berries, games and media, pie tables and kanban, docs and blog, comms and sync, dashboard and charts, project pages and demo front page.
- [x] Integration: biome, tsc, check.mjs, full vitest on the combined tree.
- [ ] Playwright e2e and the a11y suite on the built site (not run here).

## Decisions

- Product is Bleuet; Blue Design stays the design system's name. The farm is Ferme Bleuet, Saint-Félicien.
- Farm pages moved from /demo/* to /app/*; old paths redirect (scripts/routes.mjs and demo/routes.tsx LEGACY_REDIRECTS).
- Onboarding gate removed (it trapped first visitors); the tour stays in the menu and settings.
- Dogfooding joke: DOGFOOD in domain.ts, used by the kanban card (Biscuit, Review column) and the docs callout.

## Files touched

About 220 files: apps/site (pages, demo/, farm/, gallery/, catalogs), packages/three (berries), packages/ui (SidePanel), packages/data (Kanban renderMeta), packages/charts, packages/meta (share copy), scripts/routes.mjs, e2e, README pair.

## Changelog line

See CHANGELOG.md, 2026-12-18, first entry.

## Retro

Duration: about 2 h with 10 agents in parallel; Verified how: biome, tsc, check.mjs, 253 test files green, screenshots of home and kitchen; Wasted time on: agents hitting a stale shared dev server (restart Vite after packages/ui changes); Faster next time: give each agent its own Vite port; Perfect? no; Follow-up: see OPEN.md (e2e, English-only library labels, unused catalog keys).
