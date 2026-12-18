# Redo the design side panel on top of Bleuet

## Asked

Alex (project thread "Restructure design site side panel"): make the left side panel collapsed by default, split into Components (small things) and Screens (big demos), like shadcn, with a docs/wiki kept apart, and a documentation popup on each component. Alex chose to close PR 128 and rebuild the panel on the new Bleuet main, because main's "the whole site is Bleuet" commit (60ab2e2) overlaps the old panel.

## Plan

- [x] nav.tsx: design group = Briques (elements, components, particles, audio, microphone), Écrans (builder), Documentation (wiki, docs, blog), Projet (roadmap, status, history, urls, comparisons, tests, automations)
- [x] nav.tsx: SECTION_IDS updated to the new section ids (and scripts/routes.mjs, demo/routes.tsx redirect)
- [x] navItems.i18n.ts and catalog.pages.ts: fr and en labels, Documentation popup strings
- [x] componentDocs.ts (copied from PR 128) and its test
- [x] ComponentGallery.tsx: a Documentation button per package, opening a Dialog
- [x] crumbs.test.tsx: expectations for the new ids
- [x] npm run check, coverage, browser look at desktop and popup (phone not looked at)
- [x] CHANGELOG line
- [ ] PR, assign AldeRoberge, merge when green, close PR 128

## Decisions

- Bleuet's SidePanel already keeps only the current section open, so "collapsed by default" is covered. The old `defaultClosed` change is not carried over.
- Bleuet's big demo screens are its farm sections, so Écrans holds the builder only.

## Files touched

-

## Changelog line

-

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
