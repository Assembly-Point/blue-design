# APDS swarm state

Last updated 2026-12-19 by the thread "Run Blue Design improvement swarm".

## Objectives

Make Blue Design (APDS) the shared, accessible, tested UI foundation for the ecosystem, one small validated change at a time. Source of truth: the brief in the thread, AGENTS.md and CLAUDE.md.

## Agent assignments

The 10 read-only Haiku audits from the brief were run in iteration 1 (see below). Code changes stay small and inline, one PR each.

## Baseline (2026-12-19, d1ca2d0)

- `npm run check`: lint, typecheck, 1,946 unit tests in 307 files, roadmap and script checks all pass.
- Open follow-ups: handoffs/OPEN.md.

## Completed work

- Data table filters fold behind one Filters button under 640 px (packages/data/src/FacetBar.tsx). Handoff: handoffs/2026-12-19-1828-claude-facet-fold.md. Checked at 390 px with screenshots. Tests: 1,948 pass.

## Outstanding work

- Audits from the brief (application UX, architecture, component parity, accessibility, performance, migration matrix) are not done.
- Open items in handoffs/OPEN.md, including the Meta duplicate head tags and the calendar phone view.

## Key findings

- Meta duplicates: static head tags and the React `<Meta>` helper both emit title and og tags. Fix needs a browser check, since React 19 hoisting is involved.
- CardGrid tests select `button[aria-expanded]`, which is fragile now that the filter toggle is also a disclosure button.

## Architectural decisions

- Filter chips and Clear stay outside the phone fold, so active filters are never hidden.
- Branch for this work: claude/project-thread-aox0uz, merged to main by PR after `npm run check` passes.

## Known regressions

None known from this change.

## Next tasks

- Trim CSS so firstLoadCssGzip can return to 34000 bytes: main raised the limit to 38000 on 2026-12-19 (scripts/bundle-budget.json) because CSS measured about 36 KB after recent merges. Trim it, then lower the limit.

1. Calendar phone view: under about 480 px, add an agenda or list view (handoffs/OPEN.md, calendar chips item).
2. Meta duplicate tags in the head (handoffs/OPEN.md, favicons item).
3. Start the accessibility audit (Agent 06 brief) with the existing e2e/a11y.spec.ts findings.

## Audit iteration 1 (read-only, 10 agents, 2026-12-19)

### Scope and blockers

- APDS repo (`Assembly-Point/apds`) is attached and cloned. Work only through `agent/*` branches and PRs. Nobody pushes `main`.
- Target app repo `Assembly-Point/ap` is NOT accessible from this session. Application-side migration audit (AGENT 10) is limited to what this repo records. Blocked until access is granted.
- No `node_modules` and no `dist/` in the clone: tests, typecheck and bundle sizes are not measured yet.
- `apps/demo` named in CLAUDE.md does not exist; demo lives in `apps/site/src/demo/`.

### Agent assignments (iteration 1, read-only audits)

| Agent | Role                   | Status                                        |
| ----- | ---------------------- | --------------------------------------------- |
| 01    | Application experience | Done (see findings)                           |
| 02    | Architecture           | Done                                          |
| 03    | Component gap          | Done                                          |
| 04    | Design research        | Done (directional; not re-checked on the web) |
| 05    | Visual design          | Done                                          |
| 06    | Accessibility          | Done (static, no browser)                     |
| 07    | Interaction and motion | Done (static)                                 |
| 08    | Developer experience   | Done (source read only)                       |
| 09    | Performance            | Done (static; not measured)                   |
| 10    | Migration ecosystem    | Done (ap repo blocked)                        |

### Key findings (prioritized)

### Accessibility (highest risk)

- Dropdown arrow keys move a visual highlight only; DOM focus stays on trigger (`packages/ui/src/Dropdown.tsx:54-119`). WCAG 4.1.2, 2.4.3.
- Phone "More" sheet in `packages/shell/src/Nav.tsx:111-116` has no focus move, trap or restore. WCAG 2.4.3.
- Tab overflow menu `Nav.tsx:244-262` has role=menu without keyboard handling. WCAG 2.1.1.
- `useFocusTrap` selector omits select and textarea (`packages/feedback/src/hooks.ts:121`).
- Nested live regions in `packages/feedback/src/ToastHost.tsx:118,131,152`.
- Unguarded spinners ignore reduced motion (`ui/src/Progress.tsx:81`, `shell/src/CiPill.tsx:93`, `shell/src/Splash.tsx:79`, `feedback/src/ReconnectDialog.tsx:86`, `feedback/src/AsyncButton.tsx:52`).
- Hardcoded English labels: `feedback/src/announce.ts:66` ("Open"), `data/src/table-parts.tsx:114` (`Resize ${col.header}`).
- OPEN.md says the Nav "More" button sits inside the tablist; the source now places it outside (`Nav.tsx:236-241`). Likely stale; confirm with a live axe run.

### Tokens and visual language

- Literal `text-transform: uppercase` in `apps/site/index.html:20` breaks the no-all-caps rule. `packages/meta/src/card.ts:119,129,139` renders uppercase app names into share cards. Decide on the share card exemption.
- About 60 literal `border-radius` and about 10 literal box-shadows bypass tokens; `scripts/check-tokens.mjs` does not scan radius, shadow, font or uppercase.
- Focus is defined twice: global rule uses `--ap-accent` (`tokens.css:288`), `--ap-focus` is defined per skin and used by `ProgressRing.tsx:94`.
- Skin `retro` overrides `--ap-font` to Tahoma/Verdana, departing from the Lexend default with no note.

### Motion and interaction

- Duration values are scattered: 100, 120, 150 (Tailwind default from bare `transition-*`), 220, 300, 320, 500, 600, 700 ms. Easing token `--ap-ease` is used only in effects.css.
- Hover scale in `packages/ui/src/spinners.css:906-911` breaks the colour-only hover rule.
- Dismissal is inconsistent: ColumnMenu uses `mousedown`, Dropdown and ColorPicker use `pointerdown`. ColumnMenu and Dropdown do not return focus on Escape.
- Disabled opacity varies (30, 40, 50).

### Architecture

- `clamp` defined in 9 files; `sortRows` has two signatures; 30 shared names in `check-exports.baseline.json` that may only shrink.
- i18n fragmented: six packages alias `Lang`; `ui/src/footerStatus.ts:1` hard-types locales.
- Theme resolution and first-paint script duplicated in three places; storage keys drift (`ap.theme`, `apds:theme`).
- 21 source files exceed the 400-line rule (e.g. `charts/src/NodeEditor.tsx` 1198 lines, `data/src/Gantt.tsx` 970).
- `scripts/check-layers` only matches single-quoted imports.
- Coverage floors are low: ui 19%, audio 12%, shell 34%, three 32%.

### Performance (static)

- Service worker precaches every lazy chunk (`scripts/sw-generator.mjs:14-19`), so first install downloads the whole app.
- Entry chunk pulls demo and gallery docs eagerly (`apps/site/src/router.tsx:24`, `pages.tsx:20`). Builder has no code splitting (`apps/builder/src/main.tsx:14-25`).
- No bundle budget in `scripts/build.mjs`.

### Components and API

- Missing shared parts: Select, Radio, date and time picker, Tooltip, generic Popover, Combobox. None are on `site/roadmap.json`.
- Prop vocabulary drifts: Badge tone (`bad`, `warn`, `ok`) vs Alert and Button (`danger`, `warning`, `success`); no shared size scale; `onChange` passes a boolean on some components and an event on others.
- `packages/ui` exports raw `src/`, is `private`, has no types or build output.

### Architectural decisions (proposed, not yet approved)

1. Consolidate helpers (`clamp`, `undo`, `parseStored`) and i18n imports into one L-2 module, with re-exports for one release.
2. One theme resolver and one first-paint source; migrate storage keys through `registerKey`.
3. Extend the check scripts to CSS, direct `matchMedia`, `import()` and a 400-line limit with a baseline.
4. Two-tier tokens (primitives and semantics), with `--ap-focus` as the single focus token.

### Next tasks (small PRs, one task each)

1. Fix the Dropdown focus model and Escape focus return (`ui/src/Dropdown.tsx`), with a test that asserts `document.activeElement`.
2. Add `select` and `textarea` to `useFocusTrap`, with a test.
3. Replace unguarded spinners with `motion-safe:` variants.
4. Move `announce.ts` "Open" and table resize label into `en.ts` and `fr-CA.ts`.
5. Remove the uppercase on `apps/site/index.html:20`. Decide on share-card uppercase with Alex first.
6. Extend `scripts/check-tokens.mjs` to flag uppercase and literal radius and shadow outside token files, with an allow-list for look-alike demos.
7. Measure: run `npm ci`, then `npm run check` and `npm run build`, and record a baseline in this file.

### Regressions

None. No code has changed in this iteration.

### Open questions for Alex

- Access to `Assembly-Point/ap` for the migration audit.
- Is uppercase in share-card app names allowed?
- Should the phone "More" sheet move to the ui `Dialog` (native modal)?
