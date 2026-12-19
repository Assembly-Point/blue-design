# Name each Details link on the landing page

## Asked

Swarm audit (site, read-only): four identical "Details" links on the landing page give screen reader users no context (WCAG 2.4.4).

## Plan

- [x] Add the Site.Landing.Details.For key (fr and en) with the card title.
- [x] Use it as aria-label on the Details link in Landing.tsx.
- [x] Run biome, tsc and scripts/check.mjs.
- [ ] Look at the landing page once in a browser (not run in this session).

## Decisions

- Keep the visible text "Details", since the link sits next to the title. Only the accessible name changes.

## Files touched

- apps/site/src/Landing.tsx
- apps/site/src/catalog.landing.ts

## Changelog line

Not added: no visible change.

## Retro

Duration: about 10 min; Verified how: tsc, biome, node scripts/check.mjs; Wasted time on: none; Faster next time: n/a; Perfect? no (no browser check); Follow-up: browser check of the landing cards, French and English.
