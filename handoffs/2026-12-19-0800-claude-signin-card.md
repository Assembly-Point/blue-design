# Sign-in card look (signed-out Security section)

## Asked
Make the Google sign-in landing nicer: the app logo, and a blurred picture of the app behind the panel. Added later: the sign-in page needs a favicon that matches the app and loads while signed out.

## Plan
- [x] Find where sign-in is shown. There is no full-screen landing in this repo: the button lives in the signed-out state of SecurityPanel, shown in Settings.
- [x] Backdrop: tiny WebP of the Settings window screenshot (128 px), in packages/shell/src/signInBrand.ts.
- [x] Logo: the favicon mark, drawn inline as an SVG image.
- [x] SignInCard with a `brand` prop on SecurityPanel. SettingsRoute passes the Blue Design brand.
- [x] Favicon: apps/site/index.html links were `/design/favicon.svg`, which Vite prefixed again, so they pointed at the SPA HTML. Changed to `/favicon.svg` and `/favicon.ico`.
- [x] Typecheck, biome, vitest (shell and site), Playwright renders at 390x844 and 1440x900.

## Decisions
- Card sits inside the Settings window, not full screen: it is the only sign-in surface here.
- The consent line under the button is kept (it is a data-sharing disclosure, not a caption).
- Logo is drawn with `<img src="data:image/svg+xml,...">` instead of raw HTML, to pass the biome XSS lint rule.

## Files touched
- packages/shell/src/SignInCard.tsx (new), packages/shell/src/signInBrand.ts (new)
- packages/shell/src/SecurityPanel.tsx, packages/shell/src/security.css, packages/shell/src/index.ts
- apps/site/src/demo/SettingsRoute.tsx, apps/site/index.html
- CHANGELOG.md

## Changelog line
Sign-in: the signed-out Security section now shows a sign-in card with the Blue Design mark and a blurred picture of the app behind it. The browser tab icon also loads before sign-in.

## Retro
- Duration: about one session.
- Verified how: Playwright renders (phone and desktop) with the Worker mocked, favicon href checked, tests and typecheck.
- Not verified: the real Google button (no client id), builder app (no sign-in there).
- Follow-up: the builder index.html has the same `/design/builder/...` favicon risk; it has no public folder, so it is not changed here.
