# Second cut of the first-load script (swarm P4)

## Asked

Swarm backlog P4: after the route split the site entry still weighed 421 KB gzip. Find what pulls it in and cut it.

## Plan

- [x] Trace the entry with a throwaway Vite plugin (static importer chain back to index.html)
- [x] `apps/site/src/demo/routes.tsx`: /app/operations, /app/picking, /app/berry-sage and /app/profile load on demand (they pulled in audio, the assistant and settings)
- [x] `apps/site/src/Landing.tsx`: the sample dashboard (charts, farm data) loads lazily behind a 40rem skeleton
- [x] `apps/site/src/main.tsx`: automations start from the new `@blue-design/automations/start` subpath (zod leaves the entry; the subpath also breaks the index -> RulesPage -> start chunk cycle rolldown warned about)
- [x] Bundle budget lowered to 303000, changelog, swarm state

## Decisions

- Automations start one dynamic import later. Their first tick was already at boot plus 0 ms; it is now boot plus one chunk fetch, which no rule can notice (ticks are 30 s).
- The dashboard is the last section of the landing, so it loads lazily rather than being split further.

## Files touched

apps/site/src/{demo/routes.tsx, Landing.tsx, main.tsx}, packages/automations/package.json, scripts/bundle-budget.json, CHANGELOG.md, docs/swarm/APDS_SWARM_STATE.md

## Changelog line

The Blue Design home page loads faster: a first visit downloads 289 KB of script instead of 430 KB.

## Retro

- Duration: 25 min.
- Verified how: check-bundle (first-load 289 KB, all JS 2452 of 2485 KB), tsc, vitest site/scripts/automations 384 passed. Playwright on the built site: /, /app/berry-sage, /app/profile?settings=profile (same as live), /app/operations, /app/picking, /automations, /app/kitchen, /components and client-side navigation with no page errors; landing dashboard renders 32 SVGs and the automations `start` chunk loads.
- Wasted time on: nothing notable.
- Perfect? yes.
