# Clear apds worktrees, lose nothing

## Asked

Clear the apds worktrees, make sure everything is pushed to main, no lost changes in the GitHub folder.

## Plan

- [x] Inventory worktrees, leftover folders, local and remote branches
- [x] Check leftover folders for unique content (apds-watchedfolder: only deletions vs branch tip plus scratch screenshots; the rest were empty)
- [x] Find unintegrated commits from deleted local branches (git fsck), bundle them outside the repo
- [x] Salvage the two handoff files that never reached main
- [x] Open PR, merge when CI is green

## Decisions

- Another session had already removed the worktrees and local branches while I worked; the checkout was clean on main.
- Backup bundle of 30 unintegrated tips: C:\Users\demersa\Documents\apds-backup\apds-deleted-branches-2026-12-18.bundle (also kept as local refs/backup/*).
- Not restored: pre-rename (@apds) files, old WIP stashes and the abandoned Bleuet landing; they are in the bundle.
- Remote branches are left as they are (deleting them is Alex's call).

## Files touched

- handoffs/2026-12-17-2300-claude-phone-bottom-tab-bar.md, handoffs/2026-12-18-0223-claude-site-side-panel.md (recovered)

## Changelog line

None (no product change).

## Retro

Duration: 25 min; Verified how: merge-base file comparison per recovered tip, bundle verify; Wasted time on: merge-tree conflicts on squash-merged branches (useless); Faster next time: compare PR head SHAs from gh pr list first; Perfect? no; Follow-up: about 130 stale remote branches could be deleted.
