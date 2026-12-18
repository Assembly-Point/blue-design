# Language button cut to "E..." after switching language

## Asked

Text disappears after: open the drawer, change language, close, change again, open, refresh. Find the bug and fix it. (A phone screenshot showed the header language button as "E..." and four drawer labels blank, in French.)

## Plan

- [x] Reproduce in Chromium (phone size, dark, fr and en): nothing disappeared in the DOM
- [x] Find the cause of the "E..." button: Button locks its width to the first label (packages/ui/src/buttonLabel.ts)
- [x] Reset the lock when the language changes
- [x] Test next to the code
- [ ] Blank drawer labels (Elements, Components, Audio, Microphone): not reproduced, cause unknown

## Decisions

- The lock exists so "Copy for AI" then "Copied" does not move neighbours. A language change rewrites every label, so Button passes the locale as resetKey and measures again.
- Kept the lock for same-language label changes (test covers it).

## Files touched

- packages/ui/src/buttonLabel.ts, packages/ui/src/Button.tsx, packages/ui/src/buttonLabel.test.tsx

## Changelog line

The language button no longer shrinks or cuts its label ("E...") after you switch language.
  fr: Le bouton de langue ne rétrécit plus et ne coupe plus son texte (« E… ») après un changement de langue.

## Retro

Duration: long; Verified how: Playwright in Chromium (width 68.28 px locked, font 0.95em before; 69.94 px and normal after), vitest fails without the fix, tsc and ui tests pass; Wasted time on: looking for a DOM or i18n bug (text was always present), the screenshot pointed at layout; Faster next time: ask for a screenshot first; Perfect? no; Follow-up: blank drawer labels in OPEN.md
