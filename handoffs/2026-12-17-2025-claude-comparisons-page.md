# Comparisons page

## Asked

Add a /comparisons page to the design site comparing Blue Design with common design systems like shadcn.

## Plan

- [x] Page apps/site/src/Comparisons.tsx (cards, feature matrix, when to pick, where Blue Design is behind)
- [x] Route, nav entry, build route list
- [x] Build, look at it in the browser pane (dark, desktop)

## Decisions

- Compared with shadcn/ui, MUI, Chakra UI, Ant Design. Ratings come from public docs as known on 2026-12-17, not fetched live; the page says so.
- Marks use an icon plus screen-reader text, never colour alone.
- English only, like the other site pages.

## Files touched

- apps/site/src/Comparisons.tsx, router.tsx, nav.ts; scripts/routes.mjs; CHANGELOG.md

## Changelog line

A new Comparisons page puts Blue Design next to shadcn/ui, MUI, Chakra UI and Ant Design.
fr: Nouvelle page Comparaisons qui met Blue Design à côté de shadcn/ui, MUI, Chakra UI et Ant Design.

## Retro

Duration: 10 min; Verified how: build + browser pane dark desktop; Wasted time on: nothing; Faster next time: n/a; Perfect? no; Follow-up: check light mode and phone width; have someone verify the competitor ratings.

## Update 20:35

Added live side-by-side demos (LiveDemos.tsx, shadcn-look.css): shadcn look recreated in CSS, not the real package. Checked dark, light, phone. Not done: MUI/Chakra/Ant demos.

## Update 20:45

Three Sonnet agents added demos/MoreComponents.tsx (7 shadcn rows), Mui.tsx, Antd.tsx, Chakra.tsx, LookParts.tsx + look css. Checked dark, light, no overflow. Biome leaves a few noDescendingSpecificity CSS warnings. Mui.tsx is 303 lines.

## Update

Three Sonnet agents added ShadcnOverlays, ShadcnData, OthersMore (about 30 rows). Built in a worktree because the main checkout had an unresolved merge. Skipped: context menu, command palette, side panel, toast for MUI/Ant/Chakra. origin/main build of apps/demo was broken (missing ./DataDemo) when checked: not mine.
