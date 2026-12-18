# Parity loop: Blue Design must beat the apps it will replace

Goal (Alex, 2026-12-17): before any app (Blue List, vvd-photo-metadata, Folding, Hexalt, Storage, Chess, Autobots, vvd-*) moves onto Blue Design, every Blue Design component it uses must be as good or better than what that app has today. Example: the Gantt in vvd-photo-metadata and the node/workflow editor behind Auto Subs are richer than the Blue Design ones. Nothing is replaced if it would be a downgrade.

## Queue

Live queue = the `docs/` folder of the permanent worktree `C:\Users\demersa\Documents\GitHub\apds-parity`. Every agent uses it through one CLI, from any directory:

```
node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\taskq.mjs <command>
```

| Folder | Meaning |
| --- | --- |
| `docs/pending/` | Waiting for an agent. |
| `docs/working/` | Claimed. Has `agent`, `heartbeat`, `deadline`. |
| `docs/completed/` | Done (`status: completed`) or retired after 3 failed attempts (`status: failed`). |
| `docs/comparisons/` | One report per scouted app or area: what the reference does, what Blue Design does, the gap. |
| `docs/WISHES.md` | Tools and docs agents said they needed. The orchestrator builds them. |

Commands: `status`, `list [state]`, `show <id>`, `new --kind K --title T --app A --priority 1-3 --budget MIN --body-file F`, `claim --kind K --agent NAME`, `beat <id> --note "..."`, `done <id> --retro "..." [--pr URL]`, `fail <id> --reason "..."`, `reap`.

Kinds: `scout` (use the apps, compare, write `implement` tasks), `implement` (build one small gap fix), `ship` (rebase, merge, watch deploy), `tooling` (orchestrator only).

## Deadman switch

- Every claimed task has a `budget_min` (default 30). `beat` at least every 3 minutes, after every meaningful step, with a one-line note.
- No beat for 10 minutes, or 5 minutes past the deadline: the orchestrator runs `reap`, the task goes back to `pending` with `attempts + 1` and a log line. The third failure retires it as `failed` for a human or a stronger agent.
- Stuck on one approach for 10 minutes: stop, `fail --reason` with what you tried. That is a good outcome, not a bad one.
- A beat that prints `OVERDUE`: finish or `fail` now.

## Roles (prompts in `docs/roles/`)

| Role | Model | Count | Does |
| --- | --- | --- | --- |
| Orchestrator | Sonnet | 1 | Runs the loop, spawns and replaces agents, reaps, reviews diffs, reads every retro, builds the tools in WISHES, keeps pending full. Emails Alex only on catastrophe. |
| Scout | Haiku | 2 | Launches a reference app and the Blue Design equivalent, uses both, writes the comparison and `implement` tasks. |
| Implementer | Haiku | 2 | Claims one `implement` task, builds it in its own worktree, opens the PR, files a `ship` task. |
| Shipper | Haiku | 1 | Rebases, fixes conflicts, waits for green CI, squash-merges, watches Deploy, files a `fix main` task if red. |

Each agent does ONE task, then reports and exits. The orchestrator spawns the next. Retro is mandatory: "what I would do differently" and "WISH: <tool or doc that would have made this faster>".

## Rules for every agent

1. Reference apps are read-only (code and data: never save, edit, delete or import anything in them; autobots: only `run.bat keep`, plain `run.bat` kills the running instance): never edit, commit, or restart a repo other than Blue Design. Only stop processes you started yourself.
2. Blue Design work: `git fetch origin`, then `git worktree add C:\Users\demersa\Documents\GitHub\apds-<slug> -b agent/<slug> origin/main` from the `apds` checkout. Never touch the dirty shared checkout. Never push `main`. Stage files by name. Land through a PR (see `CLAUDE.md`).
3. Run `npx biome check --write <your files>` before every push. Tests assert behaviour, not that a sentence exists.
4. Québec French in UI strings (fr and en both), no em dashes anywhere, ASCII in `.ps1`.
5. Screenshots: `node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\shot.mjs <url> <out.png> [--dark] [--w N] [--click css]`. Do not use browser MCP tools (the panes are shared and will collide).
6. Git Bash can fail with `fork: Resource temporarily unavailable` under load: wait 30 seconds, retry, or use PowerShell.
7. Live Blue Design: https://alderoberge.com/design/ (demo at `/design/demo`). Local: `node scripts/build.mjs; npx serve dist -l <port>`.
8. Secrets, tokens, personal data never go in task files, handoffs or commits.

## Orchestrator cycle

1. `taskq reap`, then `taskq status`.
2. Keep 5 Haiku agents busy: 2 scouts (while scout tasks exist), 2 implementers, 1 shipper (or an extra implementer when no PR is waiting).
3. When an agent reports: read its retro, add WISH lines to `docs/WISHES.md`, build the cheapest wishes first (tools in `scripts/`, better role prompts, better task templates).
4. Review each PR diff for quality before the shipper merges (`gh pr diff`): if it is a downgrade, comment on the task and file a fix task.
5. When pending has fewer than 6 tasks, file new `scout` tasks for areas not yet compared (re-scout merged work to check parity is really reached).
6. Commit the queue snapshot (completed tasks, comparisons) from `apds-parity` by PR, small and often.
7. Measure commit-to-deploy time (`gh run list`) and shorten it; log the numbers in `docs/WISHES.md`.
8. Catastrophe only (production down and not fixable, data loss, repeated red `main`, runaway cost): email alderoberge@gmail.com with what happened and the exact state.

## Rename note (2026-12-18)
The project was renamed on `main`: root package `blue-design`, workspace scope `@blue-design/*` (was `@apds/*`), Tailwind radius `rounded-blue-design`. Folder names (`apds`, `apds-parity`, `apds-<slug>` worktrees) and the live URL (`/design`) are unchanged. Read `git log origin/main` and the package.json files before assuming an `@apds/...` import still exists; run `npm install` in a worktree if dependencies look stale after a rebase.

## Route note (2026-12-18)

The old live demos moved to the "Bleuet" farm pages under `/design/app/<name>` (e.g. data/Gantt: `/design/app/kitchen`, node graph: `/design/app/irrigation`, chess: `/design/app/chess`); `/design/demo/data`, `/design/demo/graph` and `/design/demo/chess-board` now 404 or redirect to `/design/app/operations`. Task bodies written earlier still name the old demo routes: find the real route with `git fetch; git show origin/main:scripts/routes.mjs` or `node scripts/demo-urls.mjs` in a fresh worktree, and for any component use `/design/demo/variant/<id>/` (still live). Say the real route in the ship task body.
