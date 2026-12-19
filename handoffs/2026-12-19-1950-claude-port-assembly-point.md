# Port Assembly Point to APDS, back-port what APDS lacks

## Asked

"Port assembly-point repo to use APDS. Make sure APDS has almost 100% parity of style and features as assembly point app. You can back port any missing features. The goal is to improve APDS and port assembly point to use the system."

## Plan

- [x] Four read-only audits (site chrome, galaxy landing, dashboard and statistics, style and tokens), 2026-12-19. Results are in the matrix below.
- [x] Back-port 1: `assembly-point` skin and focus tokens (this PR).
- [x] Back-port 2: error report redaction, action log and the "fix this error" AI prompt (packages/feedback: redact.ts, actionLog.ts, aiPrompt.ts). Still open from the audit: a global uncaught-error toast wired to ToastHost.
- [ ] Back-port 3: catchphrases and build badge (packages/shell).
- [ ] Back-port 4: chart time range switch (packages/charts), from AP js/chart-range.js.
- [ ] Back-port 5: audio header buttons with long-press volume popover (packages/audio, shell).
- [ ] Back-port 6: Privacy and Terms pages (apps/site).
- [ ] Back-port 7: scale gauge, camera path and galaxy math as pure modules with tests (packages/three or a new package).
- [ ] Port: assembly-point consumes APDS. See `docs/handoffs/` in the assembly-point repo for the migration steps.

## Decisions

- The galaxy canvas is wrapped, not rewritten: it is a 2D canvas with a hand-written 3D projection and about 1,000 coupled lines. Pure math (camera spline, rubber band, nearest planet, scale formatter) is extracted with tests; a React `<Galaxy>` wrapper owns the canvas and the frame loop.
- Assembly Point is a skin (`data-skin="assembly-point"`), not a fork of the tokens. A skin only overrides tokens, so every component gets the look for free.
- The focus ring is now three tokens (`--ap-focus-ring-color`, `--ap-focus-width`, `--ap-focus-offset`). Defaults keep the old 2px accent ring, so no other skin changes.
- Worker: AP keeps its GitHub specific code (scan, registry, runs, activity, leadtime, handoff parsing). It moves Google sign-in, sessions, the status cron, rate limiting and security headers to the APDS platform.
- Hover on the AP world-back button scales it; that breaks the colour-only hover rule and is not ported.
- The AP wordmark uses uppercase; not ported (no all-caps rule).

## Migration matrix (APDS parity, from the audits)

| Area | Status in APDS | Next |
| --- | --- | --- |
| Tokens, fonts, skins | Now FULL via the new skin | Check every component in the skin, light and dark |
| Language switch, settings page, update banner, seasons, sortable tables, donut, bars, stat tiles, status engine, auth, cron | FULL | none |
| Error report | PARTIAL: no redaction, action log, global toast | Back-port 2 |
| Build badge, catchphrases | MISSING | Back-port 3 |
| Chart time range (1h to 1y) | MISSING | Back-port 4 |
| Audio header buttons, volume popover | PARTIAL | Back-port 5 |
| Music styles lofi and classic, adaptive mood | PARTIAL: chill, ambient, pulse only | Port patterns from AP js/sfx.js |
| Frame debugger (pause, step, speed, layers) | PARTIAL: DebugLog and PerfPanel only | Large, later |
| Privacy and Terms | MISSING | Back-port 6 |
| Analytics (GA4, DNT and GPC gating) | MISSING | Needs an owner decision: adds a third party tag |
| Security checklist page | PARTIAL | Reuse SortHeader, port the 12 checks as data |
| Galaxy (camera, scale gauge, world panel, deep links) | MISSING | Back-port 7 |
| Dashboard, statistics, handoffs | MISSING | Port pure data modules with their tests, then pages |
| Line chart smoothing, table column persistence | PARTIAL | Small follow-ups |

## Files touched

- packages/tokens/src/skins.css, tokens.css, theme.ts, catalog.ts, ThemePicker.tsx, tokens.test.ts
- scripts/shot.mjs (PW_CHROMIUM override for a browser that does not match the Playwright version)
- packages/feedback/src/redact.ts, actionLog.ts, aiPrompt.ts (new, with tests), errorReport.ts (redacts message and stack), index.ts

## Changelog line

Blue Design has an Assembly Point skin (black space, warm ink, Helvetica, round controls), and the keyboard focus ring width, gap and colour are tokens.
  fr: Blue Design a une apparence Assembly Point (espace noir, encre chaude, Helvetica, contrôles arrondis), et l’épaisseur, l’écart et la couleur de l’anneau de focus sont des jetons.

## Insights

- A skin that only overrides tokens needs no component edits: the audits found one place (the focus rule) where a value was hard-coded, and turning it into tokens was the only change outside skins.css.
- Packages are private, source-only workspaces (no build, no version). The assembly-point repo cannot `npm install` them from a git URL because npm does not resolve a sub-folder of a monorepo, so the port uses a git submodule plus npm workspaces (see the assembly-point handoff).

## Retro

Duration: in progress; Verified how: tokens tests (40 pass), typecheck, built site and screenshots of the skin in dark and light; Wasted time on: Playwright browser version mismatch (fixed with PW_CHROMIUM); Faster next time: set PW_CHROMIUM first; Perfect? no, only back-port 1 of 7 is done; Follow-up: the unchecked boxes above.
