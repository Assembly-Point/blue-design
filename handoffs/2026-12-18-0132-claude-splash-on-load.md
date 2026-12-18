# Show the splash screen on page load

## Asked

Alex: "Show it on page load while it's loading" (the SplashScreen component, after asking whether one exists).

## Plan

- [x] Split apps/site main.tsx: thin entry shows SplashScreen, then loads the app (boot.tsx) behind it
- [x] Steps from real states (loading code, starting the page); error state plus reload when the app chunk fails
- [x] fr/en strings in a small catalog (boot.i18n.ts), language from detectBrowserLocale
- [x] Short fade-in delay so a fast load does not flash a loader
- [x] Test for the step state logic
- [x] Look at it rendered (desktop dark and phone light: slow load, failed load; app mounts and splash is removed)

## Decisions

- Reading: the ui `SplashScreen` (Card Studio port), on the site at /design. apps/demo not touched.
- main.tsx keeps only React, the splash, the i18n catalog and the CSS; everything else is a dynamic import, so the splash paints before the heavy bundle runs.
- The splash is not shown in a fast start: it fades in after 200 ms (the shell `Splash` waits 400 ms for the same reason).

## Files touched

- apps/site/src/main.tsx, boot.tsx (new), boot.i18n.ts (new), bootSteps.ts (new), bootSteps.test.ts (new)
- apps/site/src/styles.css
- CHANGELOG.md

## Changelog line

- The site shows the splash screen while it loads, with the loading steps and a reload button if the start fails.
  fr: Le site affiche l’écran de démarrage pendant son chargement, avec les étapes et un bouton de rechargement si le démarrage échoue.

## Retro

Duration: ~20 min; Verified how: vitest (3 tests + i18n), tsc, biome, vite build (entry 73 kB gz, app chunk 321 kB gz), Playwright screenshots with the app chunk delayed and blocked; Wasted time on: node_modules missing in the container, repo Playwright version has no browser here; Faster next time: use the global Playwright; Perfect? no (desktop light and phone dark not looked at, apps/demo has no splash); Follow-up: see OPEN.md
