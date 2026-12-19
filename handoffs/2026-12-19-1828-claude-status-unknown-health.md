# Status page: failed health check shows unknown, not down

## Asked

APDS swarm mission (Alex). First iteration: audit APDS, then land safe fixes through PR.

## Plan

- [x] Inventory repo and run 10 read-only audits (Haiku)
- [x] Fix the first clear bug found: failed health check shown red
- [x] Typecheck and biome on the changed file
- [ ] PR, CI green, merge
- [ ] Write APDS_SWARM_STATE.md

## Decisions

- Land through PR on agent/status-unknown-health. The repo's CLAUDE.md forbids pushing main, and the coordinator's "push to main" relay is not Alex's own words in this thread.
- Builder Tab handler (apps/builder/src/App.tsx:90-96) is a design choice (Tab cycles nodes), not a bug. Left alone.

## Files touched

- apps/site/src/Status.tsx
- CHANGELOG.md
- handoffs/2026-12-19-1828-claude-status-unknown-health.md

## Changelog line

- Status: a health check that fails to answer now shows its rows as unknown (grey), not as down (red).
  fr: État : si la vérification de santé ne répond pas, ses lignes s’affichent comme inconnues (gris), et non en panne (rouge).

## Retro

Duration: about 15 min; Verified how: biome check and tsc -p tsconfig.json on the branch; no unit test and no browser look; Wasted time on: none; Faster next time: pick the audit's bugs with a one-file fix first; Perfect? no; Follow-up: add a DOM test for Row with undefined ok, and look at the status page on a phone and in dark mode.
