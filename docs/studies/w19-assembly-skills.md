# W19: Assembly Point UI inventory and owner UX rules

Read-only study. Sources: `assembly-point` (main checkout, worktree copies ignored), `vvd-claude-ui-design-skill`, and `~/.claude` (global CLAUDE.md, skills listing).

Correction to the premise: assembly-point is **vanilla JS + Canvas**, not React. Its CLAUDE.md says "vanilla JS + Canvas". Pages are static HTML plus IIFE scripts that publish globals (`window.APShell`, `window.APStats`, `window.APCharts`, `window.APTable`, `window.APError`). No `.tsx`, no React, no Vite found under the main checkout. The port to React is a rewrite, not a wrap.

## 1) Inventory

| Feature | Where (main checkout) | Key names |
|---|---|---|
| Shared chrome: theme switch, profile menu, Google sign-in, API helper | `js/shell.js` | `APShell.init(navHref)`, `NAV`, `ICON`, `applyTheme`, `renderGoogleButton`, `mount`, `api` |
| Google sign-in button (custom face over Google's hidden button) | `js/shell.js` (`renderGoogleButton`), `css/shell.css` (`.gsi-wrap`, `.gsi-face`, `.gsi-real`) | `POST /api/auth/google` |
| Sortable, draggable, hideable tables | `js/data-table.js`, `css/data-table.css` | `window.APTable`, `sortRows`, `normalizePrefs`, `readPrefs/writePrefs` (localStorage `ap.table.<id>`), `SORT_ICON`, `COLUMNS_ICON` |
| Statistics page (tabs, range, tiles, health) | `statistics/index.html`, `js/statistics.js`, `js/statistics-data.js`, `js/statistics-technical.js`, `css/statistics.css` | `RANGES` (24h, 7d, 30d, 90d), `rangeFromUrl`, `renderHealth`, `renderTiles`, `renderAuth`, `signInHealth` |
| Statistics sub-pages | `statistics/deployments/`, `statistics/technical/`, `statistics/velocity/`, `js/deployments.js`, `js/velocity.js` | `velocity-data.js`, `deployments-data.js` |
| SVG charts | `js/charts.js` | `donut`, `line`, `niceTicks`, `smoothPath`, `timeLabel`, `fullTimeLabel`, `compact` |
| Dashboard (site checks, gates) | `dashboard/index.html`, `js/dashboard.js`, `js/dashboard-extra.js`, `js/dashboard-activity.js`, `css/dashboard.css` | `cfg.minUptime`, `maxLatencyMs`, `maxStaleDays`, `requireCi`, `requireChangelog`; `c.uptime = {s, v, t}` gate rows |
| Settings page | `settings/index.html`, `js/settings.js` | sections via `?section=` |
| Security page | `security/index.html`, `js/security.js` | `ai` / `AI-specific problems` copy, bilingual string pairs |
| Status page | `status/index.html` (no `js/status*.js` found) | not studied in depth |
| Changelog page and banner | `changelog/index.html`, `templates/changelog.html`, `js/update-banner.js`, `js/build-badge.js` | `build-badge`, `update-banner` |
| Errors with "Copy for AI" | `js/error-report.js` | `APError.show(el, err, {label, doing, file})`, label `Copy for AI` / `Copier pour l'IA` |
| Page titles | `js/page-title.js` | "App · Page" rule |
| i18n | `js/i18n.js` | `window.AP.lang`, fr/en |
| Easter-egg / seasons | `js/seasons.js`, `js/seasonal-icons.js`, `js/seasonal-start.js`, `js/catchphrases.js`, `js/sfx.js`, `js/audio-controls.js` | seasonal icon set |
| Galaxy / spectrogram | `js/spectrogram.js`, `index.html`, `path-to-probability/index.html` | not studied in depth |
| Worker API | `worker/index.js`, `registry.js`, `scan.js`, `runs.js`, `activity.js`, `authstats.js`, `leadtime.js`, `handoffs.js`, `boot.js` | unknown JSON `{error}` with 404 for unknown API routes |

Requested components, checked by grep:
- `/roadmap` with voting: **not found** (no match for `roadmap` or `vote` in `js`, `css`, `worker`, `docs`, `settings`, `status`, `security`, `dashboard`).
- Nice 404 page with guidance: **not found** (no `404*` file). The worker returns plain JSON `{"error":"not found"}` with status 404 (`worker/index.js` line 536).
- Notifications system, fuzzy search, local storage offline save: not found as UI modules.
- Status page: exists. Security page: exists. Google sign-in: exists.

## 2) How the best ones work

- **Data table (`js/data-table.js`)**: one component for every table. Every sortable header carries an SVG sort icon (up/down triangles), a second click reverses, and sort goes into the URL through `onSort`, so a link restores the view. Column order and hidden columns are saved per table id in localStorage. Good because the rules (sort icon, URL state, remembered columns) are in one place and cells take text or DOM nodes only, so no HTML injection.
- **Statistics range and tabs (`js/statistics.js`)**: the range is read from `?range=` with a 30-day default, so a link reproduces the view. Tiles, a health block and donut and line cards come from pure functions in `statistics-data.js`, which keeps the render code thin.
- **Donut and line charts (`js/charts.js`)**: `donut` draws slices as stroked SVG circles with `stroke-dasharray` and a 3 px gap, a centre total that changes on hover, and an empty state message (`showEmpty`). `niceTicks` picks 1, 2, 5 steps. `smoothPath` gives a monotone curve.
- **Google sign-in (`js/shell.js`)**: Google's own button always paints a white square, so the code draws a transparent face in theme colours and lays Google's real button over it at opacity 0.01, so clicks still reach Google. Failures go to `APError.show` with a label and a file hint.
- **Error reporting (`js/error-report.js`)**: errors show inline with a "Copy for AI" action. This matches the owner rule that errors must be visible in the UI, not only in the console.

## 3) Flaws and what to avoid

- Vanilla globals (`window.APStats`, `APCharts`, `APTable`) with script order dependencies. Port to modules and typed props.
- `css/style.css` and `css/shell.css` define `--mono` as the same family as `--sans` (`Lexend`). The owner rule reserves monospace for ids, paths and versions, so this is a gap.
- `js/statistics.js` has hardcoded English strings in the render path (e.g. `'Nothing to show yet'`, `'No data yet'`, `'Uptime, all sites (24 h)'`). The owner rule requires i18n keys for every string.
- Statistics chart titles are plain strings passed to `card(host, title)`. There is no shared `EmptyState` or `Skeleton` component.
- The Google sign-in trick is fragile: an invisible real button over a fake face. Any Google markup change breaks clicks silently.
- Unknown API routes return JSON, not a designed page. Unknown site paths have no 404 guidance.
- `dashboard.js` turns "no URL set" into `'—'` and "no check yet" into `'…'`. These are sensible, but they are only shown as text, not with a next action.

## 4) Design tokens seen

From `css/style.css` (dark default; light variant follows in the same file):
- Dark: `--bg #0b0c10`, `--panel #14161c`, `--panel-2 #1b1e26`, `--line rgba(255,255,255,.1)`, `--fg #f4f2ee`, `--muted rgba(244,242,238,.74)`, `--accent #7CF2C4`, `--on-accent #03231A`.
- Light: `--bg #f6f5f2`, `--panel #fff`, `--panel-2 #efeee9`, `--line rgba(20,22,28,.12)`, `--fg #14161c`, `--muted rgba(20,22,28,.66)`, `--accent #0b6b4c`, `--on-accent #fff`.
- Semantic: `--ok #5fd08a` (light `#0f7a45`), `--warn #ffb547` (light `#8f5400`), `--bad #ff7070` (light `#b3261e`), `--info #8AB8FF` (light `#1c5fc0`), plus `-bg` tints at 0.07 to 0.15 alpha.
- Type: `--sans: "Lexend", system-ui, sans-serif`; `--mono` same family (see flaws).
- Space: `--pad: clamp(16px, 4vw, 48px)`; `.page h1` `clamp(26px, 4vw, 38px)`, weight 500.
- Radii: 8px (nav links), 10px (buttons), 14px (menu panel), 999px (badges, Google button), 50% (avatar, mark).
- Motion: `--ease: cubic-bezier(0.76, 0, 0.24, 1)`.
- Donut: size 200, radius 78, thickness 26, 3 px gap.

## 5) Port to React notes

- `<AppShell active href>`: props `active: string`; state `user`, `clientId`, `configured`, `offline`; hooks: `useTheme()` (localStorage `ap.theme`, system fallback), `useSession()` (`/api/auth/google`, `/api/config`).
- `<GoogleSignIn clientId onUser onError />`: state `loading`, `error`; keep the overlay trick only if still needed. Prefer Google's own button for now.
- `<DataTable id columns rows rowId sort onSort />`: state `order`, `hidden`, `sort`, `openRows`; persist prefs with `useLocalStorage('ap.table.'+id)`; sort in URL via `useSearchParams` (React Router or TanStack Router).
- `<StatsRange />`: prop `ranges`; state from `?range=`.
- `<Donut slices total empty />`, `<LineChart series yFormat min max empty />`: state `hover index`. Use plain SVG, not a chart library, to keep the look.
- `<ErrorNotice error label doing file />` with a "Copy for AI" button that copies a plain prompt (what, expected, error, status, URL, build, last actions; no secrets).
- `<Empty />` and `<Skeleton />` shared components.
- Data: TanStack Query for `/api/*`, Zustand only for shell state (theme, user).

## 6) Variants worth offering

Owner veto list. Each is a distinct visual or behavioural alternative, not a tweak.

1. **Console**: monospace status lines with `√` / `•` / `!` markers, no cards (beautify-cli style), for status and the dashboard.
2. **Ledger**: flat rows with dividers and no card borders, sorted tables as the main surface, for statistics.
3. **Night panel**: dark-only, accent `#7CF2C4` on near-black, with no light theme.
4. **Quiet light**: light-first, accent `#0b6b4c`, neutral panels, for public pages (privacy, terms, changelog).
5. **Notice rail**: errors and notices in one right-side rail with `role="alert"` / `role="status"` and Undo, instead of inline blocks.

## Notes on the owner rules (short)

From `~/.claude/CLAUDE.md`, `assembly-point/CLAUDE.md`, `AGENTS.md`, and `vvd-claude-ui-design-skill/skills/vvd-claude-ui-design-skill/SKILL.md`:
- No ALL CAPS anywhere (buttons, badges, headers, labels). No uppercase micro-labels with letter-spacing.
- No emoji as icons. One SVG icon family, `currentColor`.
- Tables: sort icon on every sortable header, a second click reverses, headers keyboard-focusable, product names link to their page.
- Hover and press change colour only, never size or position.
- Undo instead of confirmation for reversible actions; no native `alert` or `confirm`.
- Errors visible in UI with plain words, fix next to the error, and a "Copy for AI" action.
- Page titles "App name · Page". Landing page is the app name only.
- Every table, tab, filter and open item in the URL.
- No marketing voice; no build or architecture copy in the UI; no fake "Live" or "Verified" badges.
- Do not claim saved or backed up unless verified.
- Changelog entries describe the user change, not the handoff.
