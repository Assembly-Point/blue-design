# APDS swarm report

Newest iteration first. State and agent roster: [APDS_SWARM_STATE.md](APDS_SWARM_STATE.md).

## Iteration 3 (2026-12-19)

### Executive summary

Three changes landed directly on `main` under Alex's standing rule, each checked and live: the site loads each page on demand (first-load JS 650 KB to 420 KB gzip, budget lowered to hold it), VolumeIcon no longer pulls the 192 KB icon set (34 KB gzip less per app), and heatmaps gained a log scale and a colour legend (dashboard parity).

### Implemented improvements

| Commit | What |
| --- | --- |
| a5295ce | `VvdGlyph` (exported) draws a glyph from its elements; VolumeIcon uses a four-glyph subset checked against vvd-icons.json by a test |
| d765dff | router.tsx: every page except the landing via `lazyRouteComponent`; `firstLoadJsGzip` budget 682000 to 452000 |
| 1a56242 | `normaliseGrid(grid, 'log')`, Heatmap `scale` prop and legend (0 to peak, "(log scale)") |
| 3c607d0 | (iteration 2, landed now) script motion follows the in-app reduce-motion setting |

### Quality measures

- First-load JS: 650 KB to 421 KB gzip (`node scripts/check-bundle.mjs` after a build). An app importing only VolumeIcon: 189 KB to 2.1 KB raw.
- New tests: volume glyph parity 2, heatmap 6. Full suite 2219 passed before the reduce-motion push.

### Decisions

- X1 (system-client imported worker): already fixed on main by another thread (`@blue-design/system-schemas`).
- P2 was narrower than reported: tree-shaking already drops the icon JSON for apps that do not use VvdIcon or VolumeIcon (measured: Button alone is 26 KB).
- V1 held back: skins set `--ap-border-width` (Soft studio 0px), so applying it to fields would remove field edges and undo the 3:1 fix (PR 249). Options are in handoffs/OPEN.md.

### Next iteration

Scatter chart (dashboard parity), then a second cut of the 420 KB entry (Layout imports).

## Iteration 2 (2026-12-19)

### Executive summary

Five backlog items shipped and merged, each with tests: keyboard focus in the shell's tabs and menus, a SegmentedControl, charts that show the running period as unfinished (the dashboard's biggest chart gap), a bundle-size budget that turns a PR red when JS grows, and script animations that obey the in-app reduce-motion choice. Live: d4621d1 verified at /design/api/build after the Deploy run passed.

### Implemented improvements

| PR  | What |
| --- | ---- |
| 238 | `SegmentedControl` (radiogroup, roving focus, arrows/Home/End skip disabled), LanguageSwitcher "segmented" uses it |
| 240 | Shell tabs: arrows/Home/End move focus, aria-controls and tabpanel; overflow menu and phone More sheet: focus in, Escape returns, Tab trapped |
| 247 | `XYData.partialFrom`, `Datum.partial`: striped band, dashed tail, hollow points, hatched bar, "(in progress)" in tooltip, name and table |
| 248 | `scripts/check-bundle.mjs` + `bundle-budget.json`, CI builds and checks; `npm run check:bundle` |
| 252 | `motionReduced()`: OS, Appearance and economy mode; ripple, FLIP, particles, cursor, orb, outline, ForceGraph, `useReducedMotion` |
| 233 | (iteration 1 work, merged now) Windows path fixes in check-theme-classes |

### Quality measures

- New tests: SegmentedControl 5, Nav focus, partial 9, bundle 3, motion 3. Suites touched pass; CI green on each merged head.
- Bundle baseline now measured (see state file); before this iteration there was none.
- Dead theme classes stay at 0 (CI).

### Migration readiness

- vvd-website-analytics: period pickers map to SegmentedControl; incomplete-period charts map to `partialFrom`/`partial`. Still missing: heatmap ramps with log scale, scatter chart, Select (PR 241 RadioGroup and 244 Tooltip/Popover are open from the parallel session).

### Regressions

- None found in the product. CI: check-theme-classes failed twice on Windows only (path handling), fixed in PR 233. A docTopics import timeout hit every PR for an hour; fixed on main by PR 251.

### Next iteration

P3 route splitting, P2 icon JSON, V1 skin tokens in controls, X1 layering leak, C4 heatmap ramps.

## Iteration 1 (2026-12-19)

### Executive summary

Ten Haiku agents audited Blue Design and the target dashboard (vvd-website-analytics). Blue Design is already broad (1800+ public names, 99 roadmap items, a11y e2e on 30 routes); the gaps are in consistency and a few missing primitives. Shipped this iteration: keyboard focus that works in menus, three silent API bugs, 47 classes that rendered with no colour or radius (now blocked by a check), and token-driven motion and disabled states.

### Agent findings (highlights, each verified against the code before acting)

- **01 Dashboard:** keep URL-mirrored view state, honest incomplete-period bands, zoom with keys and pinch, Ctrl+K ask bar, plain-French errors. Friction: `.chip` and `.seg` mean two things each, hard-coded colours, hover-only tooltips, native `prompt`/`alert`, 3332-line app.js.
- **02 Architecture:** 18 packages, layered by `check-layers.mjs`. Missing primitives: Select, Radio, Tooltip, Popover, Card. Leak: `packages/system-client/src/types.ts:24` imports from `worker/`. Two Tailwind mappings (`ui/theme.css`, `tokens/tailwind.css`). 33 files over 400 lines.
- **03 Gaps:** biggest misses for the dashboard are incomplete-period marking in charts, a scatter chart, a SegmentedControl, heatmap ramps with log scale and legend, Select/Combobox, Tooltip/Popover, exported FacetBar.
- **04 Research:** focus rule uses `--ap-accent`, not `--ap-focus`; no primitive palette tier; density does not reach Tailwind spacing; only one easing; dark elevation relies on shadows that do not show on `#0e1116`.
- **05 Visual:** four disabled opacities, `rounded-apds` undefined, components ignore `--ap-border-width` and `--ap-shadow-*` so skins do not reach them, `text-lg` vs `--ap-text-lg` drift.
- **06 Accessibility:** control borders 1.42:1 (WCAG 1.4.11), Dropdown never moved focus, shell Nav tabs do not move focus, phone More sheet is not a managed modal, Kanban `aria-selected` on `li`, 6 px column resize handle, snackbar errors polite, English accessible names in tables.
- **07 Motion:** about 60 bare `transition` classes on Tailwind's 150 ms instead of tokens; ripple and FLIP ignore the in-app reduce-motion setting; Dropdown and column menu did not return focus.
- **08 API:** Switch lost its toggle when given onClick; Button lost its width lock when given a ref; callback names vary (onChange, onClose, onSelectionChange); several components have no rest spread or uncontrolled mode.
- **09 Performance:** no bundle budget anywhere; `VvdIcon` pulls a 192 KB JSON into every app that uses VolumeIcon; font import sits in a module marked side-effect free.
- **10 Migration:** the dashboard has no third-party UI library; `packages/tokens/src/tokens.css` works without React. Reference apps: Autobots (vanilla dashboard) and Storage (React). Four phases: tokens by CSS, vanilla primitives, charts, modules.

### Implemented improvements

| PR  | What                                                                                                                                     |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 231 | Dropdown focus (arrows, Home, End, return to trigger), Switch onClick chain, Button ref merge, snackbar `role=alert`, 24 px facet chips |
| 233 | `scripts/check-theme-classes.mjs` + 47 dead classes fixed, `transition` on `--ap-dur-fast`/`--ap-ease`, `--ap-disabled-opacity`         |

### Quality measures

- Dead theme classes: 47 -> 0, enforced in `npm run check`.
- New tests: 7 (controls-a11y.test.tsx, ToastHost.test.tsx). Suites run: ui, data, tokens, feedback: green.
- Bundle size, axe moderate/minor and visual regression: no new measurement this iteration (no claims).

### Migration readiness

- vvd-website-analytics: partial. Tokens can be adopted by CSS today; needs SegmentedControl, incomplete-period charts and heatmap ramps before its charts move.
- Other apps: unchanged from docs/comparisons (study-based, not re-run).

### Regressions

- None found. Built site screenshots at 1280 and 390, light and dark, showed no page errors.

### Backlog (ranked; impact x confidence / risk)

| id  | Problem                                                   | Evidence                                          | Fix                                                           | Cx  | Risk   | Validation                          |
| --- | --------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------- | --- | ------ | ----------------------------------- |
| A1  | Field borders 1.42:1, fail 1.4.11                         | tokens.css:10, Input.tsx:47                       | `--ap-control-border` at 3:1+, used by fields                 | S   | visual | contrast calc + screenshots per skin |
| A3  | Shell tabs keep focus on a tabIndex -1 tab                | shell/src/Nav.tsx:188-231                         | focus target, Home/End, aria-controls                         | S   | low    | unit test                           |
| A4  | Phone More sheet not a managed modal                      | Nav.tsx:108-116                                   | focus in, Escape, restore                                     | S   | low    | unit test                           |
| C1  | Charts show unfinished periods as finished                | XYChart, BarChart; dashboard app.js:492, 1896     | `partialFrom` prop, striped band, dotted tail                 | S-M | low    | model test + screenshot             |
| C2  | No SegmentedControl                                       | 5 period pickers in app.js:1257 ff                | `SegmentedControl` in ui, aria-pressed, URL-friendly value    | S   | low    | unit test + gallery                 |
| C3  | No Select / Radio / Tooltip / Popover                     | raw `<select>` at ~20 sites                       | primitives in ui, then replace call sites                     | M-L | medium | tests + axe                         |
| P1  | No bundle budget                                          | scripts/check.mjs, ci.yml                         | `scripts/check-size.mjs` at +5% of a CI-measured baseline     | S   | low    | CI run                              |
| P2  | 192 KB icon JSON in the ui barrel                         | ui/src/VvdIcon.tsx:18                             | per-icon modules or lazy import                               | M   | medium | bundle diff                         |
| V1  | Skins do not reach controls (border width, shadows)       | Button.tsx:87, Switch.tsx:46                      | `border-[length:var(--ap-border-width)]`, `shadow-ap-*`       | S   | visual | screenshots in 2 skins              |
| M1  | Ripple, FLIP ignore in-app reduce motion                  | ripple.ts:18, useFlip.ts:16                       | read `data-motion` and `data-perf-motion`                     | S   | low    | unit test                           |
| D1  | Focus ring uses accent, not `--ap-focus`                  | tokens.css:288                                    | use `--ap-focus`, add width/offset tokens                     | S   | visual | screenshots                         |
| X1  | system-client imports from worker                         | system-client/src/types.ts:24                     | move schema to core, extend check-layers                      | S   | low    | tsc + check                         |

### Next iteration

A3 + A4 (Nav focus), C2 (SegmentedControl), C1 (partial periods), P1 (size budget), then A1 with screenshots.
