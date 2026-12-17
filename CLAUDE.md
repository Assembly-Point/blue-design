@AGENTS.md

# APDS working notes

- Ship small, push to `main` often: Alex watches https://alderoberge.com/design live.
- Every request is a handoff file in `handoffs/`.
- The Ninajirachi quote on the Philosophy page must be exact: never invent it; Alex supplies it.

## Git rhythm (Alex, 2026-12-17)

- Commit and merge to `main` as soon as a piece works, in small commits. Never let work sit uncommitted.
- Pull often (`git fetch; git merge --ff-only origin/main`, or merge on its merits) before every edit session and before every push: many agents work here at once.
- Stage files by name; never touch files another agent is editing without re-reading them first.
- Commit often and push often: after every working piece (a component, a fix, a doc), not at the end of the task. Small commits, each pushed right away, so Alex sees it live and no agent loses work.
