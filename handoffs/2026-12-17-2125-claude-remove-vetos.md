# Remove the Vetos page

## Asked

Alex: get rid of Vetos everywhere; the agent decides what is best, no review page, never again.

## Plan

- [x] Delete apps/vetos, worker route /vetos, e2e spec, decisions and schemas in packages/variants
- [x] Remove build, dev, routes, seo, og and nav references; drop the Vetos wording from comments
- [x] AGENTS.md: the agent picks the best variant itself
- [ ] Pick one winner per component and delete the other variants (see OPEN.md)

## Decisions

- Kept packages/variants registry and the variants.ts files: the builder and tests still read them.
- Kept the D1 table `vetos` and migration 0100: dropping it deletes saved decisions, Alex's call.

## Files touched

apps/vetos (deleted), worker/src/routes/vetos.ts (deleted), packages/variants, scripts, site, AGENTS.md, tests.

## Changelog line

Removed the Vetos page.

## Retro

Duration: 30 min. Verified how: vitest on variants, meta, tokens. Wasted time on: parallel agents reverting working-tree edits; used a worktree. Perfect? no. Follow-up: winners per component.
