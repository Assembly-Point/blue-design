# Privacy page

## Asked

"Add it" (a privacy page that tells visitors about the analytics added in PR 283).

## Plan

- [x] List what the site stores and sends, from the code
- [x] /privacy page in French and English, linked from the footer, menu and palette
- [x] Checked on desktop and phone, light and dark

## Decisions

- The page states what the code does today, including that deleting an account leaves saved shortcuts and votes.
- No contact address: none was given.

## Files touched

- apps/site/src/Privacy.tsx, catalog.privacy.ts, router.tsx, nav.tsx, paletteEntries.ts, i18n.ts, Layout.tsx
- scripts/routes.mjs, packages/meta/src/share-copy.ts, CHANGELOG.md

## Changelog line

See CHANGELOG.md, 2026-12-19, "A privacy page".

## Retro

Duration: 30 min; Verified how: screenshots, tests, typecheck; Wasted time on: nothing; Faster next time: nothing; Perfect? no; Follow-up: account-erase.ts should also delete the owner's docs, doc_versions and roadmap votes, then update the page. A native speaker should check the French.
