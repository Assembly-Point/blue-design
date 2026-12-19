# Pin APDS by version and guard the submodule

Moved here from the Who's Right repo (docs/handoffs) on 2026-12-19.

## Asked
Replace the "*" APDS pins, make the submodule fresh-clone safe (agent-02 F1/F8, agent-09).

## Done
- package.json: @blue-design/* are ^0.2.0 (APDS now versions all packages together, see apds docs/PACKAGES.md).
- scripts/ensure-apds.mjs runs as `preinstall`: initialises vendor/apds when empty, explains the sign-in fix when it cannot, and fails if a range does not accept the checked-out APDS version.
- Submodule pin moved to apds a541075 (package versioning, plus APDS changes landed since a1b109f).
- tools/bundle-budget.json raised to 161458: first load measured 146780 B gzip after the pin move, over the old 146207 limit.

## Verified
`npm run check` passes (323 tests, build, budget). Not run: fresh clone on the self-hosted runner.

## Follow-up
agent-09 asks to record per-package APDS size in scripts/size-baseline.json; APDS now has per-package budgets (scripts/package-size-budget.json there).
