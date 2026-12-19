# Phone polish: checkboxes, splash, update banner, pearl outline, footer

## Asked

1. "Fix in apds the checkboxes are comically too big" (phone, Settings > Appearance).
2. "Make apds splash screen show rich loading just like card studio", then "don't use the same folding icon just the detailed loading info".
3. "Fix a new version is available doesn't say anything but it should say how long ago, what's the new features, have a title for that".
4. "Fix the pearl outline is offset in home demo".
5. "Make footer less tall and not capture drags so it can't be in the way of scrolling the page".

## Plan

- [x] Checkboxes: responsive.css forced every checkbox and radio to 44 px on touch. Now 22 px, and the wrapping label row carries the 44 px tap target.
- [x] Splash: boot-splash.mjs shows the app icon and name, a status line and a step list (page received, downloading with KB, starting) with spinner, check and cross, the slow-start line, and a failure screen with Reload and Copy error. No pop-up card artwork. Follows data-mode, then the system colour scheme. Plugin order is now post so Vite stops rewriting the icon URL.
- [x] Update banner: version.json now carries the newest changelog lines (en and fr). The strip has a title, "Built 3 hours ago · a1b2c3d" and a What's new list. Both banners (service worker and new build) read the file through useWaitingBuildInfo.
- [x] Pearl outline: the home demo wrapped a whole Input (label included) in an Outline, so the ring surrounded label plus field and sat offset. It now uses Input's own outline prop.
- [x] Footer: on phones it floats above the nav bar and takes no layout height; in overlay mode the bar ignores touches (links, buttons and the open panel still take them), so a drag that starts on it scrolls the page. Row is shorter (controls 20 px).

## Decisions

- Release notes are the newest 4 changelog entries, not "since the version you run": the build cannot know the visitor's version. The strip shows 3.
- The status chips on the footer panel are unchanged; only height and touch behaviour moved.
- Desktop footer stays a normal row under the page.

## Files touched

packages/ui/src/responsive.css, packages/ui/src/Footer.tsx, packages/ui/src/index.ts, packages/meta/boot-splash.mjs, packages/meta/boot-splash.d.mts, packages/meta/src/boot-splash.test.ts, packages/shell/src/{Update.tsx,Update.test.ts,SwUpdateBanner.tsx,NewBuildBanner.tsx,version.ts,catalog.ts,shell.css}, scripts/{build.mjs,changelog-notes.mjs,changelog-notes.d.mts,changelog-notes.test.ts}, apps/site/src/{Landing.tsx,Layout.tsx}, apps/site/vite.config.ts, CHANGELOG.md

## Changelog line

See CHANGELOG.md (5 entries dated 2026-12-19).

## Retro

Duration: about 1 h; Verified how: vitest (shell, ui, meta, scripts, site), tsc, biome, phone screenshots from the dev server (checkbox size 22 px, footer 21 px with pointer-events none, splash, failure screen, update strip, pearl ring); Wasted time on: Vite doubling the icon path in dev; Faster next time: keep a phone screenshot script in scripts/; Perfect? yes; Follow-up: none.
