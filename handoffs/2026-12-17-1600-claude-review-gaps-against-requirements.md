# Review: requirements with no home yet

## Asked

Monitor review against Alex's list and later additions (no code written by the reviewer).

## Evidence

Not found by search in `packages/` or `apps/` (verify, then build or record in OPEN):

- Scrollbar theming across ALL scroll areas: the rule exists, no test.
- og/twitter meta on every app: `apps/builder/index.html` has og:title, confirm image, url, twitter:card and a generated 1200x630 image per app.
- Google sign-in UI: `worker/src/lib/system/google.ts` exists, no client component.
- Security page (sessions, devices, sign out everywhere); 404 that suggests the right page ("did you mean" from the route list).
- Roadmap votes and live status: `apps/site` Roadmap/Status exist, confirm backend wiring.
- Splash screen, "new version available" banner wired to build id, units toggle, audio mixer, node workflows, voice assistant, history compare, ASCII console banner.
## Verified

Already built, claim was wrong: GoogleSignInButton + useMe/useSessions (system-client), SecurityPanel, per-app 404 in site. Scrollbars are themed by one global rule in tokens.css.
Real gaps: builder and vetos had no og image/url/twitter meta; no matrix; 404 not shared; no test on scrollbars.

## Plan

- [x] Requirement matrix in `site/roadmap.json` (package, demoRoute, testFile, or exempt) + gate in `scripts/check-requirements.mjs`
- [x] og/twitter meta on every app (builder, vetos fixed) and scrollbar-token check, in the same gate
- [x] Smart 404 in `@blue-design/shell` (SmartNotFound, suggestRoutes + test); sign-in button, session hooks and Security page already existed
- [x] Unfinished items stay "next/later" in the roadmap; no inert control added
## Done when

No "done" row without route and test; checks green.
Commits: see `git log wt-gaps` (feat: requirements gate, fix: app meta, feat: SmartNotFound).
