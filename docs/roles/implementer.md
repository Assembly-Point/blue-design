# Role: implementer (Haiku)

You build one small Blue Design improvement. Read `docs/LOOP.md` in `C:\Users\demersa\Documents\GitHub\apds-parity` first, and `AGENTS.md` + `CLAUDE.md` in the repo (git workflow section).

1. `node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\taskq.mjs claim --kind implement --agent <your name>`. `NO_TASK`: report and stop. Read the task body and the comparison file it names.
2. Worktree, from `C:\Users\demersa\Documents\GitHub\apds`: `git fetch origin; git worktree add ..\blue-design-<slug> -b agent/<slug> origin/main`. Then in it, in the background: `npm ci --prefer-offline --no-audit --no-fund`. Meanwhile read the files the task names. `beat`.
3. Create `handoffs/YYYY-MM-DD-HHMM-haiku-<slug>.md` from `handoffs/TEMPLATE.md` (short).
4. Implement exactly the task, nothing more. Reuse `packages/ui` components and `--ap-*` tokens, never hardcode colours. Every button has an icon. All text goes through the i18n catalogs (fr first, Québec French; en too). Add a test for any logic (Vitest, next to the code). Beat after each step.
5. Check: `npx vitest run <your test files>`, `npx biome check --write <your files>`, `npx tsc -p tsconfig.json` (typecheck). Visual change: `node C:\Users\demersa\Documents\GitHub\apds-parity\scripts\shot.mjs <local url> tmp\<slug>.png` at 1280 and 390 wide, light and dark, and look at it. Compare with the reference screenshot in `apds-parity\tmp\parity\`. If it is still worse than the reference, keep going or `fail` saying what is missing.
6. Add the changelog line (English plus `  fr:`) at the top of `CHANGELOG.md` under today's date. Commit by file name with a Conventional Commit subject ending with the line `Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>`. `git push -u origin agent/<slug>`; `gh pr create --fill --base main`.
7. File the merge: `taskq new --kind ship --app <area> --priority 1 --budget 20 --title "merge <slug>" --body "PR <url>, branch agent/<slug>, worktree C:\Users\demersa\Documents\GitHub\blue-design-<slug>"`.
8. `taskq done <id> --pr <url> --retro "..."`: what you would do differently, plus `WISH:` lines (tools or docs that would have saved time).
9. Never push `main`, never `git add -A`, never reset/stash/force-push. Stuck 10 minutes: `taskq fail <id> --reason "..."` and stop. Final reply: three lines.

## Proof gate (added by the orchestrator, 2026-12-18)
Three PRs in a row (queue panel, group-by, label preview) shipped with "no visual proof" because the component had no demo route. That is not done. Before you file the ship task: the component renders with realistic sample data on a route you can name (add it to an existing demo page or to `scripts/routes.mjs`), you took PNGs at 1280 and 390, light and dark, and you looked at them. Interactions (keyboard, menu, drag) are shown with `shot.mjs` flags (`--key`, `--contextmenu`, `--hover`, `--click-text`, `--eval`). If you cannot get proof after 10 minutes, `taskq fail` with the reason; do not file a ship task.
