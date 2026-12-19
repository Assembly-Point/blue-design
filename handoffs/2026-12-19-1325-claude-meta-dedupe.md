# Remove duplicate head tags from the client Meta helper

## Asked

Blue Design (APDS) swarm, first iteration (from Alex, thread "Run Blue Design APDS improvement swarm"): find and land safe, evidence-based improvements. Picked from handoffs/OPEN.md: "2026-12-18 claude (favicons): the client-side <Meta> appends its tags to a head that already has them, so every page has two of each."

## Plan

- [x] Read OPEN.md and MEMORY.md, locate the duplicate-tag issue in packages/meta/src/react.tsx
- [x] Add packages/meta/src/headDedupe.ts (identity selectors, stale-node finder)
- [x] Mark Meta-rendered tags with data-apds-meta and remove unmarked duplicates after mount
- [x] Add headDedupe.test.tsx (DOM outcome: one og:title, one description, one title)
- [x] Run meta tests, biome, typecheck
- [ ] Changelog line, PR, merge when CI is green, watch Deploy

## Decisions

- Remove the static copy, keep the Meta-rendered one: Meta is the owner after mount, and it updates on navigation.
- Script (JSON-LD) tags are not deduped: they have no stable identity.
- Not done: no 10-agent swarm this iteration. The repo rules say small tasks stay inline; the swarm is next.

## Files touched

- packages/meta/src/headDedupe.ts (new)
- packages/meta/src/headDedupe.test.tsx (new)
- packages/meta/src/react.tsx

## Changelog line

Link previews: pages no longer carry two copies of their title, description and share tags.
  fr: Aperçus de liens : les pages ne portent plus deux copies de leur titre, de leur description et de leurs balises de partage.

## Retro

Duration: about 25 min; Verified how: meta vitest (45 pass), biome, tsc typecheck; not checked in a browser or against the real Deploy; Wasted time on: the first clone was slow (shallow pack); Faster next time: read OPEN.md first; Perfect? no; Follow-up: confirm in a browser that the head holds one of each tag on /design; the static head copy in index.html is still there, only removed at runtime.
