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

- 2026-12-18 lessons: (1) proof gate added to implementer and shipper roles (3 PRs had no demo route); (2) shippers only see the top of a page: use shot.mjs --scroll-bottom or --full, a TriageList was live but not found; (3) agents must never force-push a branch other sessions committed to; (4) a missing Tailwind @source glob explained the empty phone canvas (charts) and may explain more; (5) PR CI does not auto-trigger on agent pushes: gh workflow run CI --ref is the workaround, cause unknown.
- shot.mjs now has --key --contextmenu --hover --eval --focus --scroll-bottom --wait-text --wait-gone --timeout: DONE 2026-12-18.
- Open: a verify command that builds, serves on a free port, shoots 4 variants (1280/390 x light/dark) of a route and writes a contact sheet PNG in one call.

## Done
- shipper: gh pr merge --delete-branch fails when main is checked out in another worktree; merge lands anyway; delete ref via git push origin --delete (added to shipper.md)
- review of #204: arbitrary text-[11px] + truncate on chips (task filed). Implementers keep using arbitrary px font sizes: consider a check-tokens rule for text-[Npx].
- taskq: shippers waiting for a queued CI run do not heartbeat and get reaped while still running (CI queue on the self-hosted pool takes 10+ minutes). Orchestrator beats on their behalf each cycle; better: a `taskq beat --pr <n>` that keeps going while `gh pr checks` is pending, or per-kind budgets (ship = 45 min).
