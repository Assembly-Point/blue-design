# Favicons for every platform, and an interface size down to 50%

## Asked
"Add in the design checklist favicons, and favicons for every platform. Right now there's no favicons for the app." And: let the interface size go below 90%, all the way to 50%.

## Plan
- [x] SCALES 50 to 130 (50, 60, 70, 80, 90, 100, 115, 130), CSS per scale, picker, tests, roadmap wording
- [x] packages/meta/src/icons.ts: one list of icon files and URLs, plus the SVG of each kind
- [x] scripts/favicons.mjs (`npm run icons`): writes favicon.svg, favicon.ico, PNGs, Apple, Android, maskable, Windows tile, Safari pinned tab into apps/site/public
- [x] head tags (schema, build, html rewrite, share-pages script), manifest icons, site and builder index.html
- [x] roadmap row "Favicons and app icons for every platform" with sub-items
- [x] tests (icons.test.ts), build, browser check

## Decisions
- Icons come from the brand mark (blue disc #1d3f9a) with a mint dot (#7CF2C4), the accent colour. Full-bleed variants for iPhone, Windows and Android maskable.
- Files are generated once and committed; resvg (already used for share cards) draws the PNGs, favicon.ico is packed by hand, so no new dependency.
- Everything lives under /design/: the site owns no root /favicon.ico.
- 50 to 80 are new steps (10 point steps); 115 and 130 kept.

## Files touched
- packages/tokens: theme.ts, tokens.css, scale.test.ts
- packages/meta: icons.ts, icons.test.ts, schema.ts, build.ts, html.ts, share-pages.ts
- scripts/favicons.mjs, scripts/share-pages.mjs, package.json
- apps/site/index.html, apps/builder/index.html, apps/site/src/AppearanceSettings.tsx
- apps/site/public: favicon.svg, favicon.ico, apple-touch-icon.png, safari-pinned-tab.svg, icons/*
- site/roadmap.json, CHANGELOG.md, handoffs/OPEN.md

## Changelog line
The app now has an icon in browser tabs, on iPhone and Android home screens, in Windows tiles and in Safari pinned tabs; and the interface size goes down to 50% (50, 60, 70, 80, 90, 100, 115, 130).
  fr: L’application a maintenant une icône dans les onglets du navigateur, sur l’écran d’accueil de l’iPhone et d’Android, dans les tuiles Windows et dans les onglets épinglés de Safari; et la taille de l’interface descend jusqu’à 50 % (50, 60, 70, 80, 90, 100, 115, 130).

## Retro
Duration: about 40 min; Verified how: npm run check (1151 tests), build then grep of the head tags on two pages, curl of each icon file, Playwright at 1280 and 390 (picked 50%, kept after reload, font size 8px); Wasted time on: the tour Skip redirect again, picker options are buttons not radios; Faster next time: reuse the proof script from the lightbox task; Perfect? no; Follow-up: real devices not checked; <Meta> duplicates head tags (see OPEN.md); at 50% on a phone the 44 px touch targets stay large next to tiny text (existing rule).
