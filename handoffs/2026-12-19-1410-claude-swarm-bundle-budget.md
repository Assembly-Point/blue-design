# Bundle-size budget in CI

## Asked

APDS swarm (Alex, 2026-12-19), backlog item P1: "Establish performance budgets and regression checks." No size check existed; first-load JS was 635 KB gzip and nothing stopped it growing.

## Plan

- [x] scripts/check-bundle.mjs + check-bundle-lib.mjs (tested): first-load JS and CSS from dist/design/index.html, all JS under dist, gzip -9
- [x] scripts/bundle-budget.json at about 5% over today's build
- [x] CI builds the site and runs the check; `npm run check:bundle` locally

## Decisions

- Gate in CI, not Deploy: a PR that grows the bundle goes red before merge instead of blocking a deploy.
- Gzip -9 per file, not a concatenation, so numbers match what a browser downloads per file.
- A metric with no limit fails, so a new metric cannot slip in unbudgeted.

## Files touched

- scripts/check-bundle.mjs, check-bundle-lib.mjs, check-bundle.test.ts, bundle-budget.json, .github/workflows/ci.yml, package.json

## Changelog line

None: no change a person using the site would notice.

## Retro

Duration: 15 min; Verified how: unit tests (3), ran the check on a fresh build (pass) and with a lowered limit (fails, lists the 5 largest files); Wasted time on: nothing; Faster next time: n/a; Perfect? no; Follow-up: first-load JS is one 635 KB chunk; split the site entry by route (OPEN.md).
