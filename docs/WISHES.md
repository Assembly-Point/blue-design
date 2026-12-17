# Wishes from agents (tools and docs that would make the loop faster)

Orchestrator: build the cheapest first, then move the line to "Done" with the commit.

## Open
- shot.mjs seeding localStorage / skipping onboarding: DONE 2026-12-17 (--init, default APDS skip, --click-text)
- launch-app.mjs wait-for-port + log tail + reuse: DONE 2026-12-17 (phototech needs ~40s)
- taskq new retries on transient git spawn errors (Git Bash fork exhaustion)
- refmap: reference-to-APDS file path map per app (scouts re-derive every time)
- Deploy speed: measure commit-to-live, remove duplicate npm run check in deploy.yml if CI already gates (orchestrator)

## Done
