@AGENTS.md

# Blue Design working notes

- Ship small, push to `main` often: Alex watches https://alderoberge.com/design live.
- Every request is a handoff file in `handoffs/`.

## Git workflow: branch, PR, auto-merge (Alex, 2026-12-17)

This section replaces every "push to `main`" rule in AGENTS.md (section 3, "Working with many agents") and in the user's global CLAUDE.md. **Nobody pushes to `main`**, local or remote. Every change lands through a pull request.

1. Start: `git fetch origin`, then `git worktree add ..pds-<slug> -b agent/<slug> origin/main` (never work in the shared checkout; never touch its dirty files). Remote/cloud sessions do the same on their own branch.
2. Commit small on `agent/<slug>`; stage files by name. Push the branch often: `git push -u origin agent/<slug>`.
3. Before opening the PR, and again if `main` moved: `git fetch origin; git rebase origin/main` (your own branch only; resolve each conflict on its merits, never take one whole side). After a rebase, push with `git push --force-with-lease`. This is the only rebase and force-push allowed; never on `main` or another agent's branch.
4. Run `npx biome check --write` on your files, then open the PR: `gh pr create --fill --base main` (body ends with the attribution line).
5. Merge it yourself as soon as CI is green: `gh pr checks --watch --fail-fast; if ($?) { gh pr merge --squash --delete-branch }` (PowerShell). Never merge a red PR: fix the failure on your branch; if `main` itself is already red from someone else's change, say so in the PR and tell Alex before merging. If it says not mergeable, rebase again (step 3) and retry. A finished PR left open is not done. (Auto-merge and branch protection are unavailable on this private repo plan, so the agent merges.)
6. After merge: remove the worktree (`git worktree remove ..pds-<slug>`), then watch the Deploy run (`gh run watch`) and report "Live: <subject>".
7. Small PRs, one task each: a PR per working piece, not one big PR at the end.
8. Append-only files (CHANGELOG.md, handoffs/LOG.md, OPEN.md, MEMORY.md) keep merge=union, so rebases do not conflict on them.

- **Always open the PR and merge it, without asking** (Alex, 2026-12-18): when a task is done and checked, open the pull request and merge it yourself once CI is green. Do not stop at a pushed branch and ask "open a PR?". Cloud sessions use `gh api` (REST) for this, since `gh pr` is refused there. The only reasons to stop are a red CI or a red `main`, as in step 5.
- `npm run sync` is for syncing a branch with `main` only; never use it to push `main`.
