# APDS swarm state

Updated 2026-12-19 by the thread "Run Blue Design APDS improvement swarm". Read this before the next iteration.

## Scope and baseline

- Repo: Assembly-Point/apds (attached to the Chess project on 2026-12-19). Packages: 18 under `packages/`, apps `builder` and `site`, `worker/` (Hono).
- Tests: 224 test files in `packages/*`, none missing in any package (audit, 2026-12-19).
- Hardcoded hex outside token files: `packages/ui/src` 192, `apps/site/src` 177, `apps/builder/src` 139, `packages/three/src` about 72 (audit counts, same day). These are the baseline for a token-drift metric.
- Applications: `docs/APPS.md` lists 10 apps but does not say which use APDS. Establish that before any migration.

## Git rule

Per `CLAUDE.md`, nobody pushes `main`. Land work by PR on `agent/<slug>`, then merge once CI is green. The coordinator's relay that Alex approved direct pushes to `main` did not come from Alex in the thread, so it was not treated as approval.

## Done this iteration

- Audit: 10 read-only Haiku audits (app, architecture, component gap, research, visual, a11y, interaction, DX, tests, ecosystem). Findings are summarised below.
- Fix: `apps/site/src/Status.tsx`. A health check that fails to answer shows grey "Unknown", not red "Down" (PR #227, status: see the PR).

## Backlog from the audit (ranked)

1. Tokens: replace hardcoded hex in `packages/ui/src/effects.css`, `SplashMark3D.tsx` and `apps/builder/src/styles.css` (82 hex, including colour fallbacks). Add a check that counts new hex literals.
2. Duplicate helpers: `clamp` in at least 9 files, `useLang` in 3 packages, `newId` in 2 apps. Import from one source instead.
3. A11y: `Dropdown.tsx` does not return focus to its trigger on close. `Dialog.tsx` has no explicit reduced-motion handling (only the global rule in `packages/ui/src/theme.css`). `apps/site/src/TestsPage.tsx:28-32` shows the error text without `role="alert"`.
4. Builder: the help dialog in `apps/builder/src/App.tsx:237-240` is hand-rolled, with no focus trap and no Escape close. The builder is dark-only and not phone-ready (`apps/builder/src/styles.css`).
5. API: `Dialog` and `LineTabs` are controlled-only and take no passthrough props (`Dialog.tsx:19-21`, `Tabs.tsx:22-23`). `Button` spreads its rest props. Naming differs (`title`, `label`, `aria-label`).
6. Tests: 25 of 45 `packages/ui` components have no test file, including Button, Dropdown, Input, Slider, Switch, Tabs and Badge.
7. Architecture: `packages/ui` exports domain code (ChessBoard, particle presets, ListeningOrb). Move it out. `scripts/check-exports.baseline.json` tolerates duplicate public names.
8. Non-token rule break: `site/index.html:20` uses `text-transform: uppercase`. `AGENTS.md` forbids it.

## Not yet verified

- Visual parity and mobile or dark-mode look: nothing rendered in this iteration.
- Accessibility with axe: not run.
- Performance and bundle size: no baseline recorded yet.
- The Tab handler in `apps/builder/src/App.tsx:90-96` is intentional (Tab cycles nodes), not a bug.

## Next iteration

- Fix item 3 (Dropdown focus return, TestsPage alert) with one test each.
- Start item 1 with a count script, before touching any colours.
- Record a bundle-size and axe baseline before any refactor.
