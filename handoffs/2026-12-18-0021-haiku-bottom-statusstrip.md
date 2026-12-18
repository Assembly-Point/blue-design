# Footer job pill wired to the site deploy

## Asked
Continue the bottom status strip (agent/status-strip, FooterJobs in packages/ui): feed it from a real job source so the pill shows only when a job runs.

## Plan
- [x] Check branch vs origin/main (up to date, no rebase needed)
- [x] Job source: the deploy run from /design/api/build (buildCiFetcher + useCiRun), mapped by deployJobs
- [x] Layout passes jobs to Footer; fr and en label
- [x] Tests: siteJobs.test.ts (4), FooterJobs.test.ts (3)
- [x] check, check-layers, check-i18n, check-button-icons, build, full tsc
- [x] Proof shots 1280 and 390, light and dark, popup, fr (tmp/status-*.png, served with a fake running deploy)
- [x] CHANGELOG en and fr
- [ ] Commit, push, PR, ship task

## Decisions
- Job = the running site deploy. The only real background job the site knows is the CI build, not an upload or sync queue.
- Progress is the CiPill estimate (past deploy durations, capped at 0.95).
- useCiRun re-renders Layout once a second only while a deploy runs.

## Files touched
- apps/site/src/Layout.tsx, apps/site/src/siteJobs.ts, apps/site/src/siteJobs.test.ts, apps/site/src/i18n.ts, CHANGELOG.md

## Changelog line
Footer job pill while the site deploys (see CHANGELOG.md).

## Retro
- Duration: about 25 min (resume).
- Verified: vitest 7 pass, tsc exit 0, check/layers/i18n/icons ok, build ok, 5 PNGs looked at.
- Wasted time on: the claim body and the brief disagreed (StatusStrip file vs FooterJobs); went with the brief.
- Faster next time: a fake-API static server for proof of any route that calls /design/api.
- Perfect? no. Follow-up: 2 console 404s appear on every page in the proof run (not checked if pre-existing).
