# Stop duplicate link-preview tags in <Meta>

## Asked

Open follow-up in handoffs/OPEN.md: "the client-side <Meta> appends its tags to a head that already has them, so every page ends up with two of each". Fix so <Meta> skips or replaces the static copies.

## Plan

- [x] Confirm the duplicates: apps/site/index.html ships title, canonical, og:* and twitter:* tags, and <Meta> adds the same tags again.
- [x] Add headDedupe.ts: after <Meta> mounts, remove the head elements it did not render (marked with data-meta-managed).
- [x] Mark every tag <Meta> renders with data-meta-managed.
- [x] Unit tests for selectors and removal (fake head).
- [x] Run meta tests, typecheck, biome, scripts/check.mjs.
- [ ] Browser check of the built site: count title, canonical and og tags on a route after navigation.

## Decisions

- Remove the static copies after mount instead of skipping them in <Meta>. Skipping would leave index.html values (home page) in place on other routes, so previews would go stale during navigation.
- Icon and manifest links are not touched, because <Meta> does not render them.
- Crawlers still read index.html, which keeps its static tags. Only the client head is changed.

## Files touched

- packages/meta/src/headDedupe.ts (new)
- packages/meta/src/headDedupe.test.ts (new)
- packages/meta/src/react.tsx

## Changelog line

Not added: the change is invisible to people using the app (head metadata only).

## Retro

Duration: about 20 min; Verified how: vitest packages/meta (47 pass), tsc, biome, node scripts/check.mjs; Wasted time on: none; Faster next time: n/a; Perfect? no (no browser check yet); Follow-up: browser count of head tags on /design/app after a route change.
