# Verify: a11y regression

## Asked

Close the gap found by the independent verification (docs/VERIFICATION-REPORT.md, E4, G2).

## Plan

- [ ] Fix aria-prohibited-attr (688 nodes), label-content-name-mismatch, color-contrast (31), aria-required-parent (20, shell More button inside role=tablist)
- [ ] Re-run the proof below and tick the report row
## Evidence

91 of 152 axe runs fail: E2E_BASE_URL=http://localhost:8797 npx playwright test e2e/a11y.spec.ts

## Done when

e2e/a11y.spec.ts green on all routes in light and dark at 375 and 1280
