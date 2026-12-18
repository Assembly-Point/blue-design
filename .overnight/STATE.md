# Overnight product evolution: STATE

Authoritative state. Read before every iteration.

## Ground rules (from Alex's brief and coordinator adaptation)

- Integration branch: `overnight/evolution` (from `origin/main` at 531f86b). **Never push to `main`.** Main triggers the Deploy workflow to production. Morning review: one PR from `overnight/evolution` into `main`, opened by Alex.
- Keep `overnight/evolution` merged with `origin/main` regularly (fast-forward or merge, no rebase, no force-push).
- Commit with explicit pathspecs. Never `git add -A`.
- Verify with `npm run check` before each push. No disabled tests, no lowered thresholds, EN and FR i18n for new text.
- Measured metrics only. See BASELINE.json.
- Role execution: the brief asks for Haiku subagents per role. This run is a single agent doing the roles in sequence. No subagents spawned yet. Say so in each run report.

## Status

- Iteration 0 (setup + baseline): done.
  - Branch `overnight/evolution` created and pushed.
  - `npm ci` ok. `npm run check` green: 283 files, 1779 tests, exit 0, ~43 s.
  - `npm run build` ok, 7.9 s, dist 15.1 MB total, JS 8.29 MB raw / 2.36 MB gzip (estimate).
- Open PRs in repo at start: #198 (claude/brave-clarke public share links), #199 (agent/gantt-dates), #200 (agent/kanban-menu). Not touched.
- Next: iteration 1 from BACKLOG item 1 (favicon duplicate meta) or item 3 (English-only strings), whichever is smallest with a test.

## Resume instructions

1. `cd /home/claude/apds && git fetch origin && git checkout overnight/evolution && git merge --no-edit origin/main` (only if tree is clean).
2. Read .overnight/BACKLOG.md; take the next todo item.
3. Implement, run `npm run check`, commit with pathspec, push `overnight/evolution`.
4. Append a run file to .overnight/runs/ and update this file.
