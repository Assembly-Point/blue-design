# Port small-1: stale branches into main

## Asked
Port unique, missing work from agent/a11y-focus, assistant-icons, bleuet-side-panel, builder-fixes, builder-ux, builder-zoom, deploy-faster, fix-main-hex.

## Decisions
- Ported builder-fixes (7d51a1f7, 50813117): conflicts in App.tsx and styles.css resolved by keeping main's --ab-* tokens and the branch's new rules; leftover hard-coded colours in the branch CSS mapped to --ab-* / --ap-black tokens.
- a11y-focus 66b10ab7: already on main (toolbar icon-only on phone, charts @source, hidden hint).
- assistant-icons 5ddd7022, 4b0c4864: already on main (size-5 icons); 4b0c4864 is handoff format only.
- bleuet-side-panel 795ac68d: already on main (componentDocs, Screens, Documentation nav).
- builder-ux 506bc6a5: changelog header fix only, noise.
- builder-zoom 8704264e: zoom, pan, handles already in main Canvas/store; 498e19a5 handoff format only.
- deploy-faster 48d0013e, 6427f95e: deploy.yml has no repeated checks, demo-urls.mjs exists.
- fix-main-hex 2f25b525, 49c01184, 55e9697e: LibraryPicker i18n, ci check.mjs, taskq --app filter all on main.

## Files touched
apps/builder/src/* (see commits 034ae2ec, 9c814766 after rebase onto main), CHANGELOG.md.

## Verified
npm run check (see reply).
