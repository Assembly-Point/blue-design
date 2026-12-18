# Wishes from agents (tools and docs that would make the loop faster)

Orchestrator: build the cheapest first, then move the line to "Done" with the commit.

## Open
- shot.mjs seeding localStorage / skipping onboarding: DONE 2026-12-17 (--init, default Blue Design skip, --click-text)
- launch-app.mjs wait-for-port + log tail + reuse: DONE 2026-12-17 (phototech needs ~40s)
- taskq new retries on transient git spawn errors (Git Bash fork exhaustion)
- refmap: reference-to-Blue Design file path map per app (scouts re-derive every time)
- Deploy speed: measure commit-to-live, remove duplicate npm run check in deploy.yml if CI already gates (orchestrator)

- Deploy speed: removed duplicate npm run check from deploy.yml (PR CI and CI on main already run it). Measured before: merge to live 112-195 s (CI 1m40 + Deploy 1m30).
- demo-urls.mjs lists every live page: DONE 2026-12-17
- shot.mjs --wait-text/--wait-gone/--timeout: DONE 2026-12-17
- Open: reference fixture that skips the phototech voice download; shot.mjs --click-visible-text; seeded read-only profile for sign-in-gated apps (storage, blue-list); a verify command for implementers that builds, serves on a free port and screenshots a route in one call.

- Deploy speed measured 2026-12-18: merge to live now about 75 s (Deploy 73 s after dropping the duplicate check; was 83-90 s) plus PR CI about 80 s. Remaining cost is npm ci, build, test:report, wrangler.
- Open: ignore known 401 console noise in shot.mjs; launch-app.mjs entries for vvd-calendrier and vvd-smart-dashboard; claim collisions: taskq claim should refuse a second task per agent name.

## Done
