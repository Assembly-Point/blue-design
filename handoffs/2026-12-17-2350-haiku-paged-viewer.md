# Paged viewer core (Pager)

Task: implement 2026-12-17-implement-paged-viewer-core-pager-model-and-pager-componen (parity loop, agent impl-10).

## Asked

Paged document viewer missing in Blue Design; Hexalt /rules is the reference (paged, keyboard, page n of N).

## Plan

- [x] pager-model.ts + tests
- [x] Pager.tsx with icon buttons, catalog keys fr and en
- [x] Demo page /demo/pager, catalog entry
- [x] Screenshots 1280 and 390, light and dark

## Decisions

- Controlled component (page + onPageChange).
- No tabIndex on the section: biome noNoninteractiveTabindex. Keys work from focus inside the viewer.

## Files touched

- packages/ui/src/pager-model.ts, pager-model.test.ts, Pager.tsx, catalog.ts, index.ts
- apps/site/src/demo/PagerDemo.tsx, routes.tsx, apps/site/src/demoPages.ts, apps/site/src/i18n.ts
- scripts/routes.mjs (build list for demo/pager)
- CHANGELOG.md

## Changelog line

Nouveau visionneur paginé (Pager), see CHANGELOG.md.

## Retro

Duration: about 20 min. Verified: pager-model vitest 6/6, biome, scripts/check.mjs, tsc, build, screenshots.
Wasted time on: demo routes need a line in scripts/routes.mjs or the prerendered folder is missing (404 on direct load).
Faster next time: a single "add demo route" recipe in the implementer role.
