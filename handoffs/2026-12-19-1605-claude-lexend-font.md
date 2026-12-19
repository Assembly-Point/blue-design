# Lexend missing from the live site

## Asked

Improve Blue Design (swarm mission). Found while checking the live site after a deploy.

## Plan

- [x] Reproduce: the built CSS has no `@font-face`, dev is fine
- [x] Import the font from `theme.css` instead of `index.ts`
- [x] `check-bundle.mjs` fails when the first-load CSS does not declare Lexend (failed before, passes after)

## Decisions

- `@blue-design/ui` is marked free of side effects, so the bundler may skip `index.ts` and the font import with it. Apps always import `theme.css`, and CSS files are exempt.

## Files touched

packages/ui/src/index.ts, packages/ui/src/theme.css, scripts/check-bundle.mjs, CHANGELOG.md.

## Retro

- Verified how: production build before and after, the built site in a browser, the full check.
- Follow-up: apps get this when they move their `vendor/apds` past this commit.
