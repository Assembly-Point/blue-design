# Visible test results and console panel (finish partial)

## Asked

Finish roadmap slice "App shell: Visible test results" and "Exposed debug logs and console" (site/roadmap.json).

## Plan

- [x] scripts/test-results-lib.mjs: Vitest JSON to test-results shape, fail first then slowest
- [x] scripts/test-results.mjs writes dist/design/test-results.json; scripts/test-report.mjs runs vitest and then it
- [x] deploy.yml: `npm run test:report` after the build
- [x] apps/site/src/debugLog.ts: console ring buffer, installed in main.tsx
- [x] ConsolePanel.tsx mounted at the bottom of /tests; TestsPage strings in fr/en (i18n.ts)
- [x] Tests: scripts/test-results-lib.test.mjs, apps/site/src/debugLog.test.ts
- [ ] Server log tail (worker log capture): not started
- [ ] Playwright report: not started

## Decisions

- Console panel lives on /tests, no new URL, so the URL tree is unchanged.
- Converter sorts; the page shows file order.
- vitest include gained apps/site/**/*.test.ts and scripts/**/*.test.mjs.

## Files touched

scripts/test-results-lib.mjs, scripts/test-results.mjs, scripts/test-report.mjs, scripts/test-results-lib.test.mjs, apps/site/src/debugLog.ts, apps/site/src/debugLog.test.ts, apps/site/src/ConsolePanel.tsx, apps/site/src/TestsPage.tsx, apps/site/src/main.tsx, apps/site/src/i18n.ts, package.json, vitest.config.ts, .github/workflows/deploy.yml, site/roadmap.json, CHANGELOG.md

## Changelog line

Yes, added under 2026-12-17 with fr line.

## Retro

- Duration: about 30 min
- Verified how: vitest (14 tests pass); converter run on a sample report; tsc -b shows no errors in touched files (other errors are from other agents' files).
- Wasted time on: scripts/test-results*.mjs were deleted from disk by another process mid-task; recreated.
- Perfect? no. Not visually checked in a browser.
