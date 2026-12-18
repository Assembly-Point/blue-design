# Restructure the design site side panel

## Asked

Alex (thread "Restructure design site side panel"): make the left side panel
1. collapsed by default,
2. split into Components (small things) and Screens (big demos),
3. like shadcn,
4. no clutter; keep a docs/wiki separate from the rest, explaining technicalities and usage; each component gets a link that opens a popup with its documentation.

## Plan

- [x] SidePanel: `defaultClosed` prop (sections start folded)
- [x] nav.tsx: tree = Composants, Écrans, Documentation (separate), Projet
- [x] i18n.ts: fr and en keys for the new section labels
- [x] Layout.tsx: pass `defaultClosed`
- [x] componentDocs.ts: bilingual docs per @blue-design package
- [x] ComponentGallery.tsx: a docs button per package opens a Dialog
- [x] Tests: navTree shape and parity; SidePanel folded by default
- [x] Checks: npm run check passes; desktop and popup looked at in the browser
- [ ] Phone width looked at (screenshot taken, not reviewed in this session)
- [x] CHANGELOG line, PR, merge

## Decisions

- "Collapsed by default" read as: every section of the panel starts folded. The panel itself stays visible.
- Components = elements, components, particles, audio, microphone. Screens = demo pages (DEMO_PAGES). Docs = wiki, docs, blog. Projet = roadmap, status, history, urls, comparisons, tests, automations, about, settings.
- Component docs popups live on /components (ComponentGallery), where the components are listed.

## Files touched

-

## Changelog line

-

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
