# Parity loop: scouts, implementers, shipper, queue

## Asked

Run Haiku agents overnight that use Blue List, phototech (Gantt, Auto Subs node editor) and the other apps, compare them with Blue Design, file handoffs, and fix every gap until Blue Design is an upgrade. Sonnet orchestrates, deadman switch on every task, folders pending/working/completed, retros feed new tools.

## Plan

- [x] Queue lib + CLI (scripts/taskq*.mjs), tested
- [x] Screenshot tool (scripts/shot.mjs)
- [x] docs/LOOP.md, APPS.md, roles/*.md
- [x] Seed 10 scout tasks, launch 5 scouts
- [ ] Orchestrator loop (heartbeat wakeups, reap, respawn, retros, deploy speed)

## Decisions

- Live queue = docs/ of the permanent worktree apds-parity (agents have separate worktrees, so state cannot live in git between commits). pending/ and working/ files are gitignored; completed/ and comparisons/ are committed.
- Shipper role merges PRs so implementers stay small. Sonnet orchestrator reviews diffs.
- Alex's email for catastrophes: alderoberge@gmail.com (second message corrected the first).

## Files touched

scripts/taskq.mjs, taskq-lib.mjs, taskq-lib.test.mjs, shot.mjs; docs/LOOP.md, APPS.md, WISHES.md, roles/*; .gitignore.

## Changelog line

(internal tooling, none)

## Retro

Duration: ; Verified how: vitest (3 tests), CLI run, shot.mjs against live site; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: loop runs all night.
