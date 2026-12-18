# Blue Design synthesis of the app studies

Sources: docs/studies/01 to 04 (first pass) and w01 to w20 (second pass). Paths below are relative to each source repo. Claims come from the reports; none were re-run. Items marked UNVERIFIED are flagged as such in the reports.
Layers: element = single control, component = composed widget, system = cross-cutting model or whole page.
Source apps: F Folding, C Cards, B Blue List, S storage, P vvd-photo-metadata, H Hexalt-1, Ch Chess/chess-experience, A Autobots, M Management, AP assembly-point, L lexique, WA website-analytics, I vvd-icons, IM interactive-map, VM vvd-map, PR press-review.

## 1. Component catalog

| Component | Layer | Source apps | Variants worth building |
|---|---|---|---|
| Icon (family, 4 variants, 3 corners, weights) | element | I, F | 3 (outline, filled, duotone) |
| Button, icon button, toggle (aria-pressed) | element | all | 3 |
| Switch / segmented control (data-set) | element | F, S, H | 2 |
| Text field, number field with warn | element | F, B | 2 |
| Time field with last-good value | element | S | 1 |
| Slider (continuous, with stops) | element | F, S, H | 2 |
| Status pill / chip / badge with count | element | S, B, H | 3 |
| Sort header (neutral, asc, desc arrows) | element | S, AP, F, PR, M | 2 (always visible; dense with focus arrow) |
| Kbd hint | element | F, WA | 1 |
| Tooltip (delay 650 ms) | element | Ch | 1 |
| Swatch / skin chip | element | F, P, S | 2 (mini window, name only) |
| Spinner, skeleton, boot loader | element | B, P, PR | 3 |
| Toast + undo snackbar | component | C, S, B, W20 | 3 (toast, timed undo bar, notice rail) |
| Inline confirm row (typed word optional) | component | F, B, C | 2 (inline, modal) |
| Sheet / dialog / ConfirmSheet / back-to-close | component | S, B | 2 (sheet, centred) |
| Context menu (roving focus, submenu, long press) | component | F, C, S, Ch | 3 (floating, bottom sheet, inline kebab) |
| Command palette (scoped, mode prefixes) | component | B, Ch, GitHub | 3 (palette-first, scoped, cheat-sheet-first) |
| Shortcut help dialog + rebind panel | component | F, GitHub, Gmail | 2 |
| Fuzzy search (fold accents, Levenshtein) | component | B (settings-index, context-menu-core) | 2 |
| Tabs / view tabs / dock tabs with collapse order | component | F, S, B | 2 |
| Tree (eye, lock, expand-all, filter, breadcrumb) | component | F | 2 |
| Inspector (docked accordion, floating) | component | F | 2 |
| Data table (sort, resize, hide, drag, URL state) | component | AP, S, A, M, PR | 3 (ledger, sheet-first, cards grid) |
| Kanban lanes | component | B | 2 |
| Calendar, Gantt | component | B | 1 each (later) |
| Node graph editor (pan/zoom, pins, minimap, history) | component | B, P | 2 (calm, coloured) |
| Force graph with list fallback | component | L | 1 |
| Charts (line, donut, bars, heatmap 7x24, zoom wrapper) | component | AP, L, WA | 4 |
| Perf panel (KPIs, timeline, flamegraph) | component | Ch, H | 2 (full, compact) |
| Status strip + per-service grid + uptime bars | component | B, A, S, AP | 3 (verdict strip, grid, console) |
| CI live pill (state, ETA, dots) | component | S | 3 |
| Notification bell + inbox | component | B, S | 2 |
| History panel with before/after compare | component | S, B, F | 3 (toast undo, timeline, bottom sheet) |
| Update banner + what's new | component | S, B, F | 3 (strip, live pill, changelog link) |
| Offline strip + pending queue count | component | S, B | 2 |
| Account menu / account card / session list | component | B, M, AP | 3 |
| Google sign-in button (first class) | component | AP, M, B | 2 |
| Settings shell (sections in URL, tabs keyboard) | component | F, B, S | 3 (tabs, sidebar, single scroll) |
| Graphics quality + feature-flag stage switch | component | H | 2 |
| Audio mixer / volume cycle | component | Ch, H | 2 |
| Splash, boot, credits roll/carousel | component | H, Ch, P | 3 |
| Map shell (frosted chrome, category bar, panel prev/next) | component | VM, IM | 3 |
| Mobile nav (bottom bar + Plus sheet) | component | B, F, S | 2 |
| AI assistant dock + chip settings | component | B, P, Ch | 2 |
| Error block with "Copy for AI" | component | AP | 1 |
| Theme system (style x mode x adaptive) | system | P, S, F, Ch | 3 axes, 5 to 7 styles |
| Design tokens (one namespace, light-dark()) | system | F, S, P, M | 1 set + skins |
| i18n (typed keys, parity test, fr/en) | system | S, F, B | 1 |
| Offline-first store + optimistic reconciliation | system | S (partial), B (drafts), Linear (third party) | 1 |
| Save targets and status (local, cloud, Drive) | system | F, B | 1 |
| Roadmap page with votes | system | B, C | 3 (kanban, ranked rail, tabs) |
| Status page | system | B, A | 3 |
| Guided 404 | system | B, A | 3 |
| Security/account page | system | B, AP, M | 3 |
| Legal / licence page with verdict tables | system | PR | 1 |
| Docs wiki + brand + gym (component gallery) | system | B | 1 |
| Layout shell (splitters, rail, dock, status bar) | system | F, S | 3 |

## 2. Top 25 elements to build first

Rank rule: reused by 3+ apps, blocks other items, or the owner asked for it by name.

1. Design tokens, one namespace, light-dark() (F `v6/css/app/01-base-theme-header.css`, `docs/DESIGN.md`; S `apps/web/src/styles.css`; M `packages/core/src/pageStyle.css`)
2. Theme store: style x mode x adaptive (P `src/vvd_photo/web/static/theme-core.js`; S `apps/web/src/lib/theme.ts`, `ui/ThemeChoice.tsx`, `lib/adaptiveTheme`)
3. Icon package wrapper (I `src/index.mjs`, `src/react.mjs`, `src/render.mjs`)
4. Typed i18n with parity test (S `apps/web/src/i18n/define.ts`, `i18n.test.ts`; F `v6/src/i18n/index.ts`)
5. Sort header with neutral arrows (S `apps/web/src/ui/table.tsx` L7-34; AP `js/data-table.js`; M `packages/core/src/table/ui/grid.ts`)
6. Data table with column prefs and URL state (AP `js/data-table.js`; S `ui/table.tsx`, `lib/tableColumns.ts`)
7. Toast + timed undo (C `src/ui/Toast.tsx`, `src/app/ProjectsPage.tsx`; B `components/shared/history-panel.js`)
8. Inline confirm row, typed word (F `v6/src/ui/settingsdlg-wire-system.ts` `askFirst`; B `components/work/security-ui.js`)
9. Sheet, ConfirmSheet, useBackToClose (S `apps/web/src/ui/overlays.tsx`)
10. Context menu with roving focus and clamp (F `v6/src/ui/ctxmenu.ts`; S `ui/overlays.tsx` L155-290; Ch `src/ui/contextMenu.ts`)
11. Command palette, scoped, `>` mode (B `components/shared/command-palette.js`; A `shell/palette.js`; GitHub docs)
12. Fuzzy search with accent folding (B `components/shared/settings-index.js`, `context-menu-core-menu.js`)
13. Shortcut registry, conflict handling, `?` dialog (F `v6/src/ui/shortcuts.ts`, `shortcutspanel.ts`)
14. Settings shell, sections in URL, tab keyboard model (F `v6/src/ui/settingsdlg-tabs.ts`, `settingsdlg.ts`)
15. Segmented control and switch (F `settingsdlg-wire.ts`; H `src/components/sim/play-graphics-settings.tsx`)
16. Status pill, chip, count badge (S `ui/SystemStatus.tsx`; M `.count` in `pageStyle.css`)
17. Offline hook + strip + pending count (S `lib/store.tsx` `useOnline`, `HistoryFeed.tsx` pending rows; B `components/shared/connection.js`)
18. Update banner + what's new (S `apps/web/src/lib/update.ts`, `updateBlurb.ts`; AP `js/update-banner.js`)
19. Notification inbox + bell (S `apps/web/src/lib/notify.ts`, `ui/Notifications.tsx`; B `components/shared/notices.js`)
20. Status page, per-service probes (B `workers/trello-sheet-sync/src/work/status.js`, `components/about/about-status.js`; A `status/index.html`)
21. Roadmap with votes (B `workers/trello-sheet-sync/src/roadmap.js`, `components/roadmap/roadmap-model.js`; C `roadmap/roadmapData.ts`)
22. Guided 404 (B `404.html`; A `views/notfound.js`) plus route-tree suggestions
23. History panel with before/after (S `apps/web/src/lib/journal.ts`, `ui/HistoryPanel.tsx`, `HistoryBar.tsx`)
24. Error block with "Copy for AI" (AP `js/error-report.js`)
25. Google sign-in first class + account card (AP `js/shell.js` `renderGoogleButton`; M `apps/worker/src/auth.ts`, `lockedPage.ts`; B `workers/.../work/auth.js`)

Next ten after these: charts (AP `js/charts.js`, L `src/lexique/web/views.js`), CI pill with ETA (S `features/settings/CiStatus.tsx`, `LiveIsland.tsx`), blue light filter (S `lib/blueFilter.ts`), node editor (B `components/automations/automations-editor.js`, `shared GraphCanvas`), tree (F `v6/src/ui/hierarchy-render.ts`), perf panel (Ch `src/ui/perfPanel.ts`), graphics quality (H `src/lib/play-gl-quality.ts`), feature-flag stages (H `src/lib/feature-flags/registry.ts`), save status (F `v6/src/ui/savestatus.ts`), mobile nav (B `components/shared/mobile-nav.js`).

## 3. Cross-app conflicts and owner vetoes

Each line needs a yes/no from Alex before it ships as default.

1. Token namespaces: F `--bg/--p1/--acc`, B `--tp-*` plus per-view `--cal-*/--gantt-*/--kb-*`, A `--bg/--fg` and `--c1/--c2`, P `--bg-base/--accent-primary`, VM `--vvd-*`. Proposal: one `--ap-*` set, skins override only that. Veto if you want to keep any app's names.
2. Dark-first or light-first. F, Ch, A, AP "Night panel" are dark-first; M uses `light-dark()`; AP "Quiet light" is light-first. Proposal: both, via `light-dark()`, default follows the OS.
3. Accent: F `#2f81f7`, AP `#7CF2C4` (night) or `#0b6b4c` (light), P orange `#e08a4f`. Needs one Blue Design default and a skin list.
4. Number of skins. F has 6+, P has 7 (names borrow other vendors' design languages), A has 9 with joke names. Proposal: 4 to 5 skins with plain names; drop the joke names. Veto list: which of Biseau retro, Vitre, Rayures fines, Studio doux, Aeroform, Prism, Bloom, Frost survive.
5. Corner style: square 0 px retro (F Win98, B retro, P aero 3 px) against rounded (radii 6/10/16 in F, 999 px pills in H). Pick a default radius scale (F's 6/10/16 is the only written one).
6. Confirm pattern: inline typed-word (F, B), native `confirm` (C), modal (S ConfirmSheet). Owner rule says undo instead of confirm for reversible actions; irreversible ones need a confirm. Proposal: undo snackbar for reversible, inline confirm for irreversible, modal only when others are affected.
7. Context menu vs palette-first (F/C right-click against B/GitHub Cmd+K). Proposal: build both on one command registry; veto if you want palette only.
8. Notifications: S bell inside status sheet, B `TpNotices` bell, C toasts. Proposal: bell with unread count plus toast plus notice rail; pick which is the default.
9. Roadmap layout: B tabs with status filter, kanban columns, ranked list with progress rail.
10. Theme persistence: S per device (localStorage); P also localStorage. Proposal: local first, sync to account when signed in. Veto if per-device is wanted.
11. Language: AGENTS.md says Quebec French first for bilingual apps; B detects `fr` else `en`; Ch default `fr`. Proposal: French default, English by browser language, switch always visible.
12. Sounds: P `theme-sounds.js` (7 kinds), Ch splash dink, H music cycle. Proposal: silent by default, one mixer, no sound in core. Veto each sound set.
13. Splash: Ch winking knight with sound, H kiosk splash 1400 ms, B honest boot loader. Proposal: boot loader shown only after a delay, skippable.
14. Voice chat: P Orville voice (not in B; B has prompt text only). Out of core unless you ask.
15. Maps: P has Leaflet 2D only; IM mixes Leaflet markup with MapLibre code (broken); VM has MapLibre 2D plus three.js 3D. Proposal: MapLibre + R3F, ignore IM code, take its panel and timeline design.
16. 3D: only H (R3F-style sim) and VM have real 3D; Ch is a CPU ray-caster. Blue Design 3D demo should come from H and VM, not Ch.
17. Data fetching: B globals on `window`, F imperative DOM, S React. Proposal: React + TanStack Query + Zustand per the stack you set; no globals. (Earlier note: apps are not all vanilla; F and B are vanilla, S and C are React.)
18. Mono font: AP defines `--mono` as Lexend. Owner rule says mono only for ids, paths, versions. Needs a mono family choice.
19. Naming: do not reuse "statut" (B: Trello categories), "dock" (F: two meanings), "inspector" (F: two UIs).
20. Third-party design names in P themes ("Aeroform", "Frost Finder", "98's Desktop"): rename before publishing (not checked by a lawyer).
21. Brand and licence: vvd-icons is private (`@vvd/icons` 0.1.0) and its MIGRATING.md says do not edit it in parallel; Blue Design must consume it, and icon gaps go back as a separate PR.
22. Direct OSM tiles in P and no attribution seen; decide the basemap provider.

## 4. Recurring owner frustrations as default rules

Taken from `~/.claude/CLAUDE.md`, AGENTS.md, assembly-point rules and the W19 notes. Each becomes a lint check or a default in the components.

1. No ALL CAPS, no uppercase micro-labels with letter spacing, anywhere.
2. No emoji as icons (PR verdicts use emoji, F rows use per-kind icons; replace with the icon family, `currentColor`, hand-chosen per action).
3. Every sortable header has a neutral/up/down icon, second click reverses, keyboard focusable; S `SortHeader` fails this today.
4. Product and project names in tables link to their page.
5. Hover and press change colour only, never size or position.
6. Undo instead of confirmation for reversible actions; never native `alert` or `confirm` (C import uses `confirm`).
7. Errors in plain words, fix next to the error, "Copy for AI" button.
8. Every state designed: empty, loading, error, success, disabled; shared EmptyState and Skeleton components (AP lacks both).
9. Page title "App name · Page", landing page is the app name alone.
10. Every page, tab, filter, sort, open item and range lives in the URL.
11. All UI strings in i18n files with a parity test; French typography (no space before `?` `!` `;`, non-breaking space before `:` and inside guillemets). Found broken in P banner, PR Legal, B profile and drive UI, C export copy.
12. Do not claim saved or backed up unless verified; show a number's source and fetch time (S CI view has no ETA, so mark any estimate as an estimate).
13. No marketing voice, no build/architecture copy in the UI, no fake "Live" or "Verified" badges. A green status must have provider evidence (B `combine()` reports ok on probe only: fix).
14. Never ship a control for a feature that does not work (B lists whatsapp/email as `soon` in connectors; hide or label).
15. Text wraps, never crops.
16. Destructive actions never silently drop data: caps on history (B 60 entries / 40 KB) and snapshots (F drops oldest half) must be visible to the user.
17. Files over about 400 lines get split (B views and P studio are 1200 to 3600 lines).
18. One source of truth per value: tokens, status copy, aliases (B `statut.js` duplicates `statut-match.js`; PR print report duplicates copy).
19. Reduced motion is respected everywhere (missing in WA, L, H splash timers).
20. Secrets never in UI text: masked cookie or token fields (A accounts textarea).
21. Settings changes are remembered, applied live, and visible in the URL section.
22. A hidden or opt-in power feature is a defect (Gmail shortcuts); shortcuts discoverable by `?` and in menus.

## 5. Gaps nobody covered

1. Offline-first with client-side prediction and server reconciliation: S and B only have drafts and per-action offline messages. No write queue found anywhere. Linear's sync engine is only known from third-party summaries (UNVERIFIED); Linear and Gmail help pages returned 404.
2. Async operations model (job states, cancel, retry, progress): only B automations engine retry delays and S CI polling were seen. No shared pattern.
3. Notification system backend (push, preferences, quiet hours): S `notify.ts` and B bell studied lightly; no settings for it.
4. Fuzzy search algorithm and ranking: only B Levenshtein helper named; no tests or scoring read.
5. Cloudflare Workers as first class: B and M workers read; no shared Hono + Zod + Drizzle + D1 template, no OpenAPI/Scalar, no OpenTelemetry anywhere. B has a 2.4 KB `openapi.json` only.
6. Roadmap votes against abuse: voter id in localStorage (B); no rate limit or auth tie-in studied.
7. Security page contents: AP `security/index.html` and B `security-ui.js` read; no session or device list exists in any app (B flaw 5). Needs a server session index.
8. Google sign-in: AP, M, B each implement it differently (hidden real button trick in AP; PKCE in M and B). Which one is the Blue Design reference is undecided; no account-chooser or consent-revoke UX studied.
9. Third-party status data: B probes 14 services with 60 s cache; no history, no incidents, no uptime bars in any app.
10. Accessibility audit: no study covered focus order, contrast checks beyond F `auditContrast`, screen reader testing, or the canvas alternatives (L graph has none).
11. Density and spacing scale across apps (W20 listed as not studied); typography scale only from F DESIGN.md.
12. Forms (validation messages, field arrays, autosave status) beyond profile form in B.
13. File upload / drop, drag and drop sorting component (A `order.js` and AP table drag only named).
14. Print stylesheets and reports: only PR studied.
15. Testing components: B gym page named but not read in depth; no visual-regression study.
16. Desktop (Electron) variants: none studied.
17. Landing/marketing pages and the Blue Design builder UI itself (drag-and-drop to HTML export): no source app has one.
18. 3D Card Studio / Hexalt visuals: H quality panel read, scene code (`HexBoard3D.tsx`, `play-reactor.tsx`) not studied for a reusable pattern. Card Studio 3D (F `#pane-3d`) not read.
19. Performance budgets and bundle size per component.
20. Not studied in depth: AP galaxy and spectrogram, WA `live-globe`, PR ownership graph, B notes view, P entities graph internals.

## 6. Proposed build order, 6 waves

Wave 1, foundation (blocks everything)
- Tokens (`--ap-*`), light-dark, radius/spacing/type scales, z-index map from F DESIGN.md.
- Theme store (style x mode x adaptive), typed i18n with parity test, URL-state hook, icon wrapper over `@vvd/icons`.
- Lint rules: no ALL CAPS, no emoji, no native confirm, no hard-coded colours.
- Elements: button, icon button, switch, segmented, field, chip, kbd, tooltip, spinner, skeleton, EmptyState.

Wave 2, feedback and overlays
- Toast + undo snackbar, inline confirm, Sheet/ConfirmSheet/useBackToClose, context menu, error block with Copy for AI.
- Notification store, bell, inbox, notice rail; offline hook, strip, pending count.
- Update banner, build badge.

Wave 3, navigation and data
- Command registry, palette, fuzzy search, shortcut registry and `?` dialog.
- Tabs, settings shell, mobile nav, layout shell.
- Sort header and data table (columns, drag, hide, URL), tree, history panel with compare.

Wave 4, system pages (owner explicitly asked)
- Worker template: Hono, Zod, Drizzle/D1, OpenAPI + Scalar at `/api/docs`, OpenTelemetry hooks.
- Google sign-in, account card, security page (sessions need server index), status page with 3rd-party probes and history, roadmap with votes, guided 404 from the route tree.

Wave 5, offline-first and async core
- Local store with versioned keys, write queue, optimistic update with server reconciliation, async job component, save targets and status.
- Charts (line, donut, bars, heatmap, zoom) each paired with a sortable table; CI pill with ETA; blue light filter.

Wave 6, rich components and showcase
- Node editor, force graph with list fallback, kanban, calendar, gantt, perf panel, maps (MapLibre + R3F), graphics quality, feature-flag stages, mixer, splash/credits, assistant dock.
- Builder (drag and drop, HTML export), veto page, demo app at alderoberge.com/design/demo exercising every feature, Playwright coverage per component.

## Roadmap additions

```json
[
  {"g":"System","t":"One --ap-* token set with light-dark() and a skin override layer","s":"next","src":"w01,w11,w15,02"},
  {"g":"System","t":"Theme store: style x mode x adaptive (time, place, ambient light)","s":"next","src":"03,w10,w11"},
  {"g":"System","t":"Offline write queue with optimistic update and server reconciliation","s":"next","src":"w10,w08,w20"},
  {"g":"System","t":"Async operation component: states, progress, cancel, retry","s":"next","src":"w07,w09"},
  {"g":"System","t":"Server session index for a security page: device, last seen, revoke","s":"next","src":"w04"},
  {"g":"System","t":"Status history: uptime bars, incidents, per-service evidence (no green on probe alone)","s":"next","src":"w05,w15"},
  {"g":"Component","t":"EmptyState and Skeleton shared components","s":"next","src":"w19"},
  {"g":"Component","t":"Visible cap notices when history or snapshots drop old entries","s":"next","src":"w03,w07"},
  {"g":"Component","t":"Fuzzy search with scoring tests and accent folding","s":"next","src":"w08"},
  {"g":"Component","t":"Command registry feeding menu, palette and shortcut dialog","s":"next","src":"w01,w20"},
  {"g":"Component","t":"Chart plus sortable table pair with list fallback for canvas graphs","s":"next","src":"w16"},
  {"g":"Component","t":"Notice rail (alert/status) with undo","s":"next","src":"w19"},
  {"g":"Rule","t":"Lint: no ALL CAPS, no emoji icons, no native confirm, no hard-coded colours, i18n parity","s":"next","src":"w19"},
  {"g":"Rule","t":"Reduced-motion and splash skip defaults for every animated component","s":"next","src":"w13,w14,w16"},
  {"g":"Template","t":"Worker template: Hono, Zod, Drizzle on D1, OpenAPI with Scalar, OpenTelemetry","s":"next","src":"w08"},
  {"g":"Page","t":"Veto page for the 22 cross-app decisions in SYNTHESIS section 3","s":"next","src":"synthesis"},
  {"g":"Page","t":"Guided 404 with search and suggestions from the route tree","s":"next","src":"w05,w15"},
  {"g":"Study","t":"Second-pass study: forms, density scale, accessibility audit, Card Studio 3D, Linear sync engine from first-party sources","s":"next","src":"w20"}
]
```
