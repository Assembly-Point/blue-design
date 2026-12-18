# Bleuet revamp, step 1: shared foundation

## Asked

"Completely revamp the whole app to be about growing blueberries. The 3d demos must show blueberries. The tables must be about baking blueberry pies. Fix the left menu. Make the app a meta thing about 1. displaying all components of the design system 2. at the same time showing it in action. Make it feel very real (even tho its a joke)." Then: "The project is meta: it's about building a tool about growing blueberries, we use the tool (design) to build itself." Then: "Add a joke about dog feeding blueberries (dog food = use your own product) in kanban and docs." Then: "MERGE ALL NOW DONT WAIT".

## Plan

- [x] One fictional farm as the single source of truth (apps/site/src/farm/domain.ts), including the dogfooding joke (Biscuit the dog).
- [x] The design lens: `<Ds name>` frames that show which component works where (apps/site/src/farm/xray.tsx + CSS).
- [x] Placeholders for the dashboard and the lens button so other pieces can import them.
- [ ] New left menu, home, 3D blueberries, pie tables, kanban and docs jokes, themed demos (next PRs, one per area).

## Decisions

- Product name Bleuet (Ferme Bleuet, Saint-Félicien, Lac-Saint-Jean); Blue Design stays the name of the design system.
- Dogfooding joke lives once in `DOGFOOD` (domain.ts) and is reused by the kanban and the docs.
- Merged this small step first, as asked; the visible revamp follows in small PRs.

## Files touched

- apps/site/src/farm/domain.ts, xray.tsx, Dashboard.tsx (placeholder), LensButton.tsx (placeholder)
- apps/site/src/styles.css (lens CSS)

## Changelog line

None: nothing visible to a visitor yet (the lens is off until a page uses it).

## Retro

Duration: 25 min; Verified how: biome check and tsc on the whole project, both clean; Wasted time on: the Playwright browser path (use /opt/pw-browsers/chromium); Faster next time: skip the onboarding gate with localStorage apds.onboarding.v1 = {"done":true} and sessionStorage apds.onboarding.shown = 1; Perfect? no; Follow-up: the visible revamp (menu, home, 3D, tables, kanban, docs).
