# Modern app kit: what Chess does that Blue Design should give every app

## Asked

"Study best practices for modern apps and make APDS help us integrate them very nicely. Also study Chess: favicon module with qualities, iOS, Facebook, Twitter, og metadata tags; footer; branding page; splash screen page; performance panel (see Chess); nodal system (see Chess); open, save, backup (see Chess)."

Reading taken: "ADOS" is APDS (Blue Design). Chess (Assembly-Point/Chess) is studied read-only; nothing is pushed there.

## Plan

- [x] Study: Chess vs Blue Design gap table per topic, plus current best practice (docs/studies/w23-modern-app-kit.md)
- [x] Head and favicon: light/dark theme-color, color-scheme, iOS web-app tags, application-name, JSON-LD, live favicon (season, badge)
- [x] Brand page: a reusable BrandPage in a package, fed by one brand config; the site's /about/brand uses it
- [x] Splash: build line, skip on click or key, a pre-script boot splash for index.html (preview page dropped, see Decisions)
- [x] Performance panel, node editor, open/save/backup: fill the gaps the study lists
- [x] check, screenshots, PR merged

## Decisions

- iOS status bar defaults to `default`, not black-translucent, so content never hides under the status bar.
- No timed intro splash: paint from the first bytes, show the splash only while loading. No separate splash preview page.
- Save helpers are headless modules; UI wiring is left to each app (OPEN.md).

## Files touched

packages/meta (schema, build, html, react, share-pages, seasons, live-icon, boot-splash), scripts/share-pages.mjs, packages/systems/src/save (doc-file, file-access, recovery), packages/charts (perfExport, PerfToolbar, PerfPanel, graphModel, NodeEditor, catalog), packages/shell (Splash, BrandPage, brand.css, brand-png, catalog), apps/site (vite.config, index.html, About, i18n), CHANGELOG.md.

## Changelog line

See CHANGELOG.md entries of 2026-12-19.

## Retro

Duration: one long session. Verified how: vitest on meta, systems, charts, shell, site; typecheck; scripts/check.mjs; build; screenshots of boot splash (dark phone, light desktop, French slow) and brand page (dark desktop, light phone). Wasted time on: a duplicate export name caught only after commit (chain did not stop). Faster next time: run typecheck before every commit. Perfect? no; Follow-up: OPEN.md lines dated 2026-12-19.
