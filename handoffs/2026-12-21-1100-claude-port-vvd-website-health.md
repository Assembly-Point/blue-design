# Port the best UI ideas of vvd-website-health

## Asked

Audit the UI of vvd-website-health and port only what is missing or better into blue-design (branch port/vvd-website-health, PR, no change to the source repo).

## Plan

- [x] Audit webapp/ui (app.css, core.js, views) and vvd-dashboard against packages/ui, charts, data, feedback
- [x] ScoreRing: single-score ring gauge in @blue-design/charts, with tests, gallery doc and demo
- [x] Skip everything blue-design already covers (see PR gap table)
- [x] npm run check green, PR opened

## Decisions

- ScoreRing reuses the Stat LEVEL table (colour, icon, word) so the three levels read the same as Meter and StatTile; no new i18n keys.
- Level rule for a score is higher-is-better (scoreLevelFor), the mirror of levelFor.
- Ring fill animation lives in charts.css with a prefers-reduced-motion off switch, like apc-pulse.
- Not ported: Lexend font (brand), purple accent palette (brand, blue-design has --ap-*), the .row to stack list (DataTable and Pager cover it), UI.html escaping (React escapes), the view registry (React Router apps), canvas charts.

## Files touched

packages/charts/src/ScoreRing.tsx, ScoreRing.test.tsx, Stat.tsx (export LEVEL), index.ts, charts.css; apps/site/src/gallery/docs.charts.tsx; CHANGELOG.md.

## Changelog line

A score ring chart shows one score from 0 to 100 with the level written out.
  fr: Un anneau de score montre une note de 0 à 100, avec le niveau écrit en toutes lettres.

## Retro

Duration: ~1 h; Verified how: npm run check (lint, typecheck, tests, hex, package size) exit 0; gallery screenshot via Playwright; Wasted time on: browser pane tools blocked by a broken local plugin hook; Faster next time: audit the smaller repo first; Perfect? yes; Follow-up: parity items listed in the PR
