# Google Analytics on Blue Design, with what people search for

## Asked

"Add Google analytics to all of my hosted projects and show it in assembly point dashboard show which projects have most visitors", then "make it show what people are searching for each app".

## Plan

- [x] Load the shared tag (https://assemblypoint.ca/js/analytics.js) in the wiki/demo app and the builder
- [x] Let the design site's report-only security policy allow the tag
- [x] `trackSearch` in packages/commands, called by the shared `SearchBox`, the wiki search and the roadmap filter
- [x] Tests: `searchTracking.test.tsx`, a SearchBox test
- [ ] `npm run check`, merged

## Decisions

- One shared script for every project instead of a copy per repo, so the measurement ID, the Do Not Track rule and the local-host rule live in one place (assembly-point `js/analytics.js`).
- The shared `SearchBox` reports every change of its text, so every Blue Design app that uses it reports searches without its own code. The script waits for typing to stop and sends each term once.
- Terms that look like an email address or a phone number are dropped by the script before sending.
- The 404 page and the legacy `site/index.html` do not load the tag (the latter is not shipped).

## Files touched

- `apps/site/index.html`, `apps/builder/index.html`, `site/_headers`
- `packages/commands/src/searchTracking.ts` (+ test), `SearchBox.tsx` (+ test), `index.ts`
- `apps/site/src/Docs.tsx`, `apps/site/src/RoadmapFilter.tsx`
- `CHANGELOG.md`

## Changelog line

Searches in the wiki, the roadmap and every search box are counted for the Assembly Point dashboard.
  fr: Les recherches dans le wiki, la feuille de route et tous les champs de recherche sont comptées pour le tableau de bord Assembly Point.

## Retro

- Not run: the live Google call. After deploy, open /design/wiki, search a word, and look for `view_search_results` in GA4 Realtime.
- Follow-up: none for this repo. The dashboard side lives in Assembly-Point/assembly-point (worker/visitors.js).
