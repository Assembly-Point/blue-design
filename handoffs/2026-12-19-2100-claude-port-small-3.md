# Port small-3: unique work from stale agent branches

## Asked
Port the valuable unique commits of 11 stale `agent/*` branches (forked from an old main) into main.

## Decisions
- Ported by hand: the phone update bar (`agent/update-strip-mobile`, e0c6955f). Main had since redesigned the strip (title, build, notes), so the one-line phone layout is reapplied to the new markup: notes and build line hidden on phones, close X first, icon-only buttons.
- Skipped, already on main: parity-loop (taskq, shot, roles, LOOP), photo-grid-selection (grid-selection.ts, CardGrid), queue-view (Queue.tsx, queue-model), splash-screen (SplashScreen), textarea-count and textarea-count-2 (duplicates; main has the uncontrolled counter), tokens-a11y (--ap-focus ring, --ap-danger-solid), webcam-saved-not-found (Webcam savedMissing), parity-snap-5 (TriageList, Kanban keys and menu, nodeWidth, focus ring, node toolbar all on main; last commit is a snapshot doc).
- Skipped, commit-all: 4 monolithic commits (163 files) written against a different package scope (`@apds/*`, main uses `@blue-design/*`) and an old tree. Missing on main but not ported: persistent undo store and SectionUndo, ServerLogTail with worker /logs/tail, Drive connect, sign-in popup, account security and device routes, autosave, live assistant, push demo. Each needs its own port against current main (see OPEN.md).

## Files touched
packages/shell/src/Update.tsx, packages/shell/src/shell.css, CHANGELOG.md, handoffs/LOG.md, handoffs/OPEN.md

## Verified
biome, typecheck, unit tests (see PR report). Not looked at in a browser.

## Retro
Perfect? no. Follow-up: commit-all features, one PR each.
