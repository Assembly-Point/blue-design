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
## Plan
- [ ] Requirement matrix in `site/roadmap.json` with `package`, `demoRoute`, `testFile`; CI fails when a "done" item has no demo route or test
- [ ] `scripts/check.mjs`: every app `index.html` has og:title/description/image/url + twitter:card; every scrollable class uses the themed scrollbar token
- [ ] Add Google sign-in button + session hook, Security page, smart 404 to `@apds/shell`
- [ ] Anything unfinished shows as "planned", never a control that does nothing
## Done when
No "done" row without route and test; checks green.
