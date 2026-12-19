# Port large-2: stale agent branches into main

## Asked
Port unique work from agent/site-side-panel, size-jumps, watchedfolder, automations-ui, button-icons, commands-coverage, dead-links.

## Decisions
- About 60 commits per branch are the same shared PR stack (#82 to #157), already on main under other ids. Only each branch tail was checked.
- Ported: appMenu coverage tests (930c2e90, fe54619b).
- Skipped, already on main: side panel split and componentDocs (add/add conflicts, main has the sections), size jumps (StackedLabel and Gantt break-words already there), watched-folder i18n keys and phone path (cherry-pick empty), Automations page and button icons (main RulesPage has templates and icons, check-button-icons exists), dead links crawler and Changelog page (#156).
- Skipped: link-preview tags for section/audio (no such route on main); changelog tag already on main.
- Not ported: fold-by-default side panel (defaultClosed, opened state): tied to the old nav, main restructured it. Open question for Alex.

## Files touched
packages/commands/src/appMenu.test.ts, handoffs/LOG.md

## Verified
vitest packages/commands/src/appMenu.test.ts (6 pass). Not run: full npm run check.
