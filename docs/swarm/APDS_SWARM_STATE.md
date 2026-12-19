# APDS swarm: mission state

Persistent state of the Blue Design improvement swarm (thread "Improve Blue Design system", started 2026-12-19). Read this first when resuming; update it at the end of every iteration. Report per iteration: [APDS_SWARM_REPORT.md](APDS_SWARM_REPORT.md).

## Objective

Make Blue Design the one UI foundation for the 10+ Assembly Point and vvd apps without losing what each app does well. Target app for parity work: `villevd/vvd-website-analytics` (vanilla JS dashboard in `interactive/`).

## How the swarm runs

- Orchestrator: one Claude session. Owns integration, conflict resolution, PRs.
- Agents: 10 Haiku subagents, read-only audits (they report, the orchestrator edits). One worktree per PR: `../apds-swarm-<slug>` on `agent/swarm-<slug>`.
- Landing: PR per piece, merged by the orchestrator when CI is green (CLAUDE.md "Git workflow").
- Worktree tip: link `node_modules/@blue-design/*` to the worktree's own packages, never symlink the whole `node_modules` from the main checkout (builds then use the main checkout's CSS).

| #   | Agent                   | Iteration 1 focus                                 | Status |
| --- | ----------------------- | ------------------------------------------------- | ------ |
| 01  | App experience auditor  | vvd-website-analytics dashboard patterns          | done   |
| 02  | Architecture auditor    | package map, tokens, layering                     | done   |
| 03  | Component gap analyst   | 44-row parity matrix vs the dashboard             | done   |
| 04  | Design researcher       | Primer, Carbon, Fluent, WCAG 2.2 benchmarks       | done   |
| 05  | Visual design           | radius, height, shadow, type, border scales       | done   |
| 06  | Accessibility           | WCAG 2.2 AA defect backlog                        | done   |
| 07  | Interaction and motion  | durations, easings, states, dismissal             | done   |
| 08  | DX and API              | refs, rest props, naming, controlled state        | done   |
| 09  | Performance             | baseline, budgets, barrel weight                  | done   |
| 10  | Migration and ecosystem | migration matrix, vanilla-JS adoption path        | done   |

## Area split between the two swarm sessions (Alex chose "split by area", 2026-12-19)

- This thread ("Improve Blue Design system"): tokens and theming, existing components, charts, shell, bundle and site performance (the backlog below).
- Second session (YACHT project thread, iteration reports in its project files): new form and overlay primitives (RadioGroup, Tooltip, Popover, Select, Combobox done; Slider/range, FileInput, Textarea polish next), hover and press states across controls, and the build and versioning of the @blue-design packages. It lands straight on `main` after `npm run check` (Alex's standing order, 2026-12-19).
- Third session (Autobots project thread, works on Alex's PC): getting apps onto APDS, following [ECOSYSTEM.md](ECOSYSTEM.md). Right is already handled by its own session (pinned at 0cc2499f on 2026-12-19), so this covers the other apps in the order listed there. Component fixes only when an adoption needs one.
- Before starting anything, check open PRs and the last 20 commits on main; claim a new item here first.

## Completed

- Iteration 1 (2026-12-19): PR 231 (menu focus, Switch onClick, Button ref, snackbar alert, facet targets); PR 233 (check-theme-classes + 47 dead classes, token motion timing, `--ap-disabled-opacity`); this file and the report.
- YACHT-thread session (2026-12-19): Dropdown keyboard model (237), skin focus ring and per-skin danger fill (236), RadioGroup (241), Tooltip and Popover with shared placement (244), Select and Combobox (250), token-vault test flake fixed (tamper flipped no bits 1 run in 256).
- Autobots-thread session (2026-12-19): app inventory and migration order (261), nested popovers and panels in the glass skin (`useLayer`, `useTopLayer`, 262), 7 callers moved from raw selects and fields to Select and Input.
- Iteration 2 (2026-12-19): PR 238 SegmentedControl (C2); PR 240 shell tabs, overflow menu and More sheet focus (A3, A4); PR 247 charts mark the running period (C1); PR 248 bundle budget in CI (P1); PR 252 script motion follows the in-app setting (M1). A parallel session landed A1 (PR 249, field edge 3:1), reduced-motion loops (235), Dropdown typeahead (237).

## Baseline (measured, see .overnight/BASELINE.json for the 2026-12-18 numbers)

- `npm run check`: 283 test files, 1779 tests (2026-12-18). Build: JS 8.29 MB raw, 2.36 MB gzip (estimate), 217 HTML files.
- New since: dead theme classes 47 -> 0 (check enforces 0).
- Bundle (2026-12-19, b182955, gzip -9 per file): first-load JS 635 KB, first-load CSS 32 KB, all JS 2367 KB. Budgets in scripts/bundle-budget.json (+5%), enforced in CI.
- Not measured yet: axe moderate/minor counts, visual-regression rate.

## Architectural decisions

1. Fix callers, never alias a wrong class name (`text-muted` -> `text-mute`); a check keeps it at zero.
2. Additive API changes only (ref merge, chained handlers); no renames without a deprecation alias.
3. Vanilla apps adopt APDS through `packages/tokens` CSS first (no React), then plain primitives, then modules (agent 10 roadmap).
4. Visual changes that alter the default look (border contrast, dialog title size) need a screenshot check before merge.

## Known regressions

- None from this swarm. Pre-existing open items stay in handoffs/OPEN.md.

- Iteration 3 (2026-12-19): route split (first-load 650 to 420 KB), VolumeIcon subset, heatmap log scale and legend; V1 held back (see report).
- Iteration 4 (2026-12-19): V1 done (skins reach button and field borders and shadows, fields floored at 1px for 3:1), C5 Scatter chart (linear, log, time; size, heat, labels, keyboard, table twin). P4: first-load JS 430 to 289 KB (lazy /app pages, landing dashboard, automations runner via @blue-design/automations/start).

## Lessons

- Scripts run on Windows runners: use `fileURLToPath` (not `URL.pathname`) and compare paths with `/` (`relative().split('\\').join('/')`). Both broke check-theme-classes in CI only.
- Two sessions ran this swarm on the same repo. Check open PRs (`gh api repos/Assembly-Point/apds/pulls`) before picking a backlog item.

## Next tasks (top of the backlog in the report)

1. Port the dashboard reel scatter (vvd-website-analytics interactive/app.js drawReelScatter) once the dashboard adopts APDS.
2. Re-run the gap matrix against the dashboard and pick the next missing component.
