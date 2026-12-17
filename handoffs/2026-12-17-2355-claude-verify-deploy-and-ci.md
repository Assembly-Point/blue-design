# Verify: Deploy, CI and Playwright green

## Asked

Close the gap found by the independent verification (docs/VERIFICATION-REPORT.md, G1, G3).

## Plan

- [ ] Confirm the Deploy run after 2c24e02 is green and live version.json equals main; fix smoke.spec.ts (Philosophy heading, Status button) and toast-stacking locator
- [ ] Re-run the proof below and tick the report row
## Evidence

12 Deploy runs failed on biome format; CI red on last 6 runs; smoke x2 and toast-stacking fail locally (E2E_BASE_URL=http://localhost:8797 npx playwright test)

## Done when

gh run list shows Deploy and CI green; npx playwright test passes
