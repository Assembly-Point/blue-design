# Wiki sidebar tree and chevron inside the highlight

## Asked

Wiki in the left panel expands into a tree of wiki pages and sub pages (chevron toggles, link still goes to /wiki). On a selected item with children, the chevron must sit inside the highlighted box.

## Plan

- [x] navTree: Wiki becomes a section over WIKI_TOPICS (nav.tsx, lang param)
- [x] SidePanel: link and chevron share one highlighted row
- [x] changelog, biome, tests, build, screenshots, PR

## Decisions

- WIKI_TOPICS has no parent/sub-topic field (4 flat pages), so the tree is one level: Wiki > each topic.
- navTree(t, lang) takes the language for the bilingual topic titles; default en.
- The active styling moves from the link to the shared row (has-[[data-status=active]]), so no size change.

## Files touched

- apps/site/src/nav.tsx, Layout.tsx, SectionPage.tsx; packages/ui/src/SidePanel.tsx; CHANGELOG.md

## Changelog line

See CHANGELOG.md top.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? yes/no; Follow-up:
