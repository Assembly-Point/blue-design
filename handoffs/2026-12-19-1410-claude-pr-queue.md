# Pull request queue

## Asked

Start a swarm of agents that listens for pull requests on Assembly-Point/apds, tests and merges them, and emails screenshots of what is new.

## Plan

- [x] scripts/pr-queue.mjs: list, wait, merge
- [x] Tests for the verdicts
- [x] docs/PR_QUEUE.md: the loop and the tester brief
- [ ] Run the queue on the open pull requests

## Decisions

- A script polls; agents start only when a pull request needs something.
- Merges are pinned to the tested commit and refused when main is red.
- Only branches of this repository by AldeRoberge are run, because their code runs on the owner's computer.
- Draft means "hold". Red or conflicting branches are left alone until idle for 20 minutes.

## Files touched

- scripts/pr-queue.mjs, scripts/pr-queue-lib.mjs, scripts/pr-queue-lib.test.mjs
- docs/PR_QUEUE.md

## Changelog line

None: no user-visible change.

## Retro

Duration: 40 min; Verified how: unit tests, `list` on the live repository; Wasted time on: worktree creation timing out on a computer at 100% CPU; Faster next time: check CPU load first; Perfect? no; Follow-up: the queue stops when its session closes.
