---
id: 2026-12-18-implement-check-button-icons-mjs-is-a-silent-no-op-on-wind
kind: implement
app: tooling
title: check-button-icons.mjs is a silent no-op on Windows (main guard compares argv path to import.meta.url): fix it and audit every scripts/check-*.mjs
priority: 1
budget_min: 25
attempts: 0
status: completed
agent: impl-93
created: 2026-12-18T05:41:44.030Z
claimed: 2026-12-18T05:46:05.844Z
heartbeat: 2026-12-18T05:49:19.268Z
deadline: 2026-12-18T06:11:05.844Z
pr: https://github.com/Assembly-Point/apds/pull/187
completed: 2026-12-18T05:50:20.758Z
---

Found by impl-91 on PR #176: scripts/check-button-icons.mjs passes locally on Windows but fails on CI (Linux), because its 'am I the entry point' guard compares process.argv[1] to import.meta.url, which never matches on Windows (backslashes, file:// URL), so the check never runs locally and agents only learn of violations from CI. Fix with pathToFileURL(process.argv[1]).href === import.meta.url (or fileURLToPath(import.meta.url) === path.resolve(process.argv[1])). Then grep every scripts/*.mjs for the same guard pattern (git grep -n 'import.meta.url' scripts) and fix each; for each fixed check run it on Windows and fix any real violations it now reports (icon-less labelled Buttons) or list them in the PR body if more than ~10. Vitest or a node:test that the guard fires for a path with backslashes. Proof: run output before/after as text saved to a PNG with python C:\Users\demersa\.claude\tools\png.py if available, else paste the command output in the PR body. Own worktree from origin/main, biome, check.mjs, PR, ship task.

## Log

- 05:49 guard fixed + helper + test; running biome/checks
## Retro

Guard fix was small; the probe-file before/after proof was the slow part. Would have run the probe first. WISH: a single script that runs one check against a temporary violation and prints before/after.
