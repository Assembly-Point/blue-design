# Pager toolbar: language switch and ?page=N

## Asked

Parity task (apds-parity): paged viewer toolbar needs EN/FR switch, "Page n of N", URL page state, test for page 3 of 12 in fr and en.

## Plan

- [x] Pager already had first/prev/next/last and position label (task 1)
- [x] Add `trailing` slot to Pager for toolbar parts; wrap nav on phones
- [x] Test label fr/en for page 3 of 12
- [x] Demo: LanguageSwitcher in trailing slot, page read from and written to ?page=N
- [x] Screenshots 1280 and 390, light and dark

## Decisions

- Reused LanguageSwitcher variant "toggle" rather than a new control.
- URL page is 1 based (?page=3 is page 3).
- No Hexalt reference screenshot exists in apds-parity/tmp/parity, so comparison was against the Hexalt toolbar description only.

## Files touched

- packages/ui/src/Pager.tsx
- packages/ui/src/Pager.test.tsx
- apps/site/src/demo/PagerDemo.tsx
- CHANGELOG.md

## Changelog line

The paged viewer has a language switch in its toolbar, and the page you are on is kept in the link (`?page=N`), so a shared link opens the same page.
fr: La visionneuse de pages a un bouton de langue dans sa barre d’outils, et la page affichée est gardée dans le lien (`?page=N`), donc un lien partagé ouvre la même page.

## Retro

Duration: about 25 min; Verified how: vitest (Pager + pager-model), scripts/check.mjs, tsc, build, shot.mjs 1280/390 light/dark; Wasted time on: a bash `..\\` path created the worktree in the wrong place; Faster next time: use forward slashes for worktree paths; Perfect? yes; Follow-up: none.
