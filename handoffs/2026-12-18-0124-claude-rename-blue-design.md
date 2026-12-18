# Rename APDS to Blue Design

## Asked

"Rename APDS to Blue Design".

## Plan

- [x] Baseline `npm run check` green before the change
- [x] Display name: APDS and "Assembly Point Design System" become "Blue Design" (UI, meta, docs, READMEs)
- [x] Code: npm scope @apds/* to @blue-design/*, build constants, component names, CSS classes, i18n keys
- [x] Rename brand mark file, regenerate lockfile and links
- [x] `npm run check` green after the change

## Decisions

- Most likely reading: the product name changes everywhere, "Assembly Point" stays as the owning brand.
- Kept on purpose, because renaming them would sign people out, reset saved settings or create new cloud resources: localStorage and IndexedDB keys (apds.*, apds:*), cookies (apds_*), cache names, the `apds` skin id, the D1 database, Worker name, GitHub repo and local folder names, the deprecated --apds-* alias tokens.
- Not edited: handoffs/ (other sessions), docs/completed/ (history), older CHANGELOG lines.

## Files touched

- About 480 text files by one scripted, ordered replace; see the PR diff.

## Changelog line

The design system is now called Blue Design.
  fr: Le système de design s’appelle maintenant Blue Design.

## Retro

Duration: about 20 min; Verified how: npm run check (lint, typecheck, 188 test files, repo checks) green before and after, production build, screenshot of the site; Wasted time on: nothing; Faster next time: avoid hard-coded scope lengths (check-layers had slice(6)); Perfect? yes; Follow-up: infra names (see Decisions) are still apds.
