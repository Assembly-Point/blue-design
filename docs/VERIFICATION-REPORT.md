# Blue Design verification report

Verifier: claude, 2026-12-17. Snapshot: `origin/main` at `97aac6e` plus my format fix `2c24e02`, built and tested in worktree `blue-design-verify` (junctioned `node_modules`, own `@blue-design` links). Live site checked through the in-app browser (curl is blocked by a Cloudflare challenge). Live `version.json` was `99d0d04` (built 22:23Z), so **the live site is behind `main`** (see G1).

Verdict words: Done = seen working or proven by a test that asserts the outcome; Partial = exists but incomplete or not wired into the live pages; Missing; Not checked = I could not exercise it.

## Results of the commands

| Command | Result |
|---|---|
| `npm run build` | pass (built 523f281) |
| `npx vitest run` | 104 files, 674 tests pass (earlier snapshot 3fc56cc) |
| `tsc -p tsconfig.json`, `tsc -p worker/tsconfig.json` | pass |
| `biome check .` | **4 format errors on origin/main, which blocked every Deploy**; fixed and pushed (`2c24e02`), now 0 errors, 17 warnings (unused suppressions) |
| `scripts/check*.mjs` (exports, footer, i18n, layers, requirements, storage, tokens, check) | all ok |
| `npx playwright test` (local wrangler dev, port 8797) | **94 failed, 76 passed** (7.1 min): 91 axe runs (aria-prohibited-attr, label-content-name-mismatch, color-contrast, aria-required-parent), `smoke` x2 (still expects the removed Philosophy heading and a "Status" button), `toast-stacking` (ambiguous `info` locator) |
| Visual matrix (`tmp/visual.mjs`): 6 viewports x light/dark x en/fr x 6 pages = 144 loads | 0 horizontal overflow; only console error is `/design/api/roadmap` 500 locally (no local D1 migration; live returns 200) |
| `check-preview.mjs` on local build | 26/28: fails `theme-color is hex` and `manifest link` |

## Sections

### A. What Blue Design is

| ID | Requirement | Verdict | Evidence | Gap or fix |
|---|---|---|---|---|
| A1 | Repo, description, FR and EN README | Partial | `README.md`, `README.en.md` exist; both still list "Philosophy" as a layer | Update layers line after Philosophy removal |
| A2 | Deployed to alderoberge.com/design, auto-deploy on push, build version and time visible | Partial | `.github/workflows/deploy.yml`; live `version.json` `{sha:99d0d04, built:22:23Z}`; **Deploy failed on 12 of the last 12 runs** (biome format) | Fixed format in `2c24e02`; confirm next run is green (G1) |
| A3 | TypeScript framework from icons to full UIs, extracted from the apps | Done | 17 packages, `docs/SYNTHESIS.md` catalog | |
| A4 | Stack: React, Vite, Tailwind | Done | `apps/site/package.json` (react 19, vite) | |
| A5 | Three.js, R3F, drei | Done | `apps/site/package.json`; 9 files import `@react-three/fiber` | |
| A6 | Hono on Workers, Zod, D1+Drizzle, KV, R2 | Done | `worker/src/app.ts`; drizzle in `worker/src/db`; KV and R2 used (`worker/src/lib/r2.ts`); live `/api/health` reports `db:true, kv:true` | |
| A7 | TanStack Query, Zustand, TanStack Router | Done | imports in 9, 6 and 12 files | |
| A8 | OpenAPI + Scalar at `/api/docs`; OpenTelemetry | Done | live `/design/api/docs` 200, `/api/openapi.json` 200; `worker/src/otel.ts` | |
| A9 | Vitest, Playwright, Biome, GitHub Actions CI | Partial | all present; but Playwright is 94 red and **CI is red on the last 6 runs** | G1, G3 |
| A10 | Electron only if needed; FastAPI only for Python | Done | one mention only, no Electron code | |
| A11 | Docs state the real stack of each app; path for plain-JS apps | Partial | `docs/SYNTHESIS.md:121` says F and B are vanilla, S and C React; no adoption guide for plain-JS apps (no web-component or script-tag entry point, grep found none) | Write a "Using Blue Design from plain JS" doc topic |

### B. The wiki

| ID | Requirement | Verdict | Evidence | Gap or fix |
|---|---|---|---|---|
| B1 | Philosophy page with exact Ninajirachi quote or intentional slot; principles on page | Missing | Page removed by `1b814fc` ("corny", handoff `2330-claude-drop-philosophy-systems`); `/philosophy` redirects to `/elements`. `CLAUDE.md` still says the quote must be on the Philosophy page; the quote has never been supplied; `e2e/smoke.spec.ts:18` still expects the heading | Owner decision recorded, but contradicts the requirement: confirm, then update CLAUDE.md, README and smoke test; move the principles somewhere visible |
| B2 | Elements (circle first, point, square, triangle, text, icons) | Not checked | route `/design/elements` is the home page; content not read | |
| B3 | Components (buttons, dropdowns, inputs...) | Done | `/design/components` gallery loads at all 6 sizes, screenshot reviewed | |
| B4 | Systems page | Missing | removed in the same commit; progress now on `/roadmap` | Same owner decision as B1 |
| B5 | Roadmap, Status, guiding 404, URL guide, Comparisons, Magic | Done | live routes 200 (roadmap, status, urls, comparisons, magic); unknown path returns real 404 with the NotFound page | Guiding content not read |

### C. Process requests

| ID | Requirement | Verdict | Evidence | Gap or fix |
|---|---|---|---|---|
| C1 | Catalog of components and systems | Partial | `docs/SYNTHESIS.md` (231 lines) dated early; roadmap has 25 partial slices and 78 open Systems leaves (`handoffs/OPEN.md`) | Refresh catalog against `site/roadmap.json` |
| C2 | Several variants per component, every package exports `variants` | Partial | `variants.ts` in 11 of 17 packages; only `meta`, `specs`, `systems`, `three`, `tokens`, `variants` export it from `index.ts`; `core`, `audio`, `i18n`, `system-client` have none | Re-export or migrate to `@blue-design/specs` (OPEN.md already lists this) |
| C3 | Veto experience for the 22 cross-app decisions | Missing | Vetos page and API removed (`46e496f`); `worker/migrations/0100_vetos.sql` still creates the table; stale untracked `apps/vetos` folder still in the main checkout. Deliberate: `CLAUDE.md` project section says "no review page, the agent picks the variant" (Alex, 2026-12-17) | The 22 decisions cannot be answered or saved. If still wanted, restore from `46e496f` |
| C4 | Figma-like drag and drop builder that exports valid HTML | Partial | `apps/builder/src/export.ts`, `export-a11y.test.ts` (passes); live `/design/builder/` 200 with its own og card; a11y e2e on builder fails | Not exercised by hand |
| C5 | Demo app at /design/demo with GitHub, Linear, Gmail, Sheets, Docs clones | Partial | live routes `demo/github`, `gmail`, `sheets`, `docs`, `issues` all 200; merged into the site by `7dc68a7`; 92 a11y failures include these | Visual quality not judged |
| C6 | QA agents on 4 viewports; each finding has a status line | Missing | `docs/qa/qa-01..05.md` exist (79, 76, 87, 104, 58 lines) but contain no status line or checkboxes per finding | Add status per finding |
| C7 | Monitor review handoffs fixed and marked done | Partial | 10 review handoffs: `main-green` has 7 unticked boxes (and main was red until `2c24e02`), `dependency-layering` and `i18n-not-adopted` each have 1 unticked, `vetos-review-redesign` has no checklist | Tick or finish |
| C8 | AGENTS.md rules: handoff per task, changelog en+fr, no em dashes | Partial | handoffs and changelog present; `.gitattributes` union merges, `scripts/sync.mjs`, `handoffs/TEMPLATE.md` present; em dashes and fr lines not scanned | |

### D. Non-negotiables

| ID | Requirement | Verdict | Evidence | Gap or fix |
|---|---|---|---|---|
| D1 | Perfect mobile UI: bottom bar, 44 px, safe areas, bottom sheets | Partial | At 375x812 the site and demo show a hamburger header and **no bottom bar** (DOM probe on `/`, `/demo`, `/builder/`), though `packages/shell/src/Nav.tsx` implements one; interactive elements under 44 px: 2 to 25 per page on phone, up to 125 at 4K; 0 horizontal overflow in 144 loads | Mount the shell bottom nav on the site; raise small targets |
| D2 | fr/en, typed catalogs, parity test, switch | Partial | `packages/i18n/src/catalogs.test.ts` passes; switch visible (FR button); `?lang=fr` works; but in French the h1 of `/`, `/components`, `/urls`, `/roadmap` stays English ("Elements", "Components", "URL structure", "Roadmap") and the Palette and `Menu.Settings.Security.*` keys are missing (OPEN.md); `check-i18n` leaves 70 hard-coded literals in 13 files | Translate page titles; clear the literals |
| D3 | Light/dark | Done | 144 loads in both schemes, screenshots | |
| D4 | Yellow (blue-light) filter | Done (code) | `BlueFilter` in `packages/tokens/src/theme.ts`; not exercised in the browser | |
| D5 | Themes/skins | Not checked | | |
| D6 | UI scaling 90/100/115/130 | Done | `SCALES = [90,100,115,130]`, `scale.test.ts` passes | UI control not viewed |
| D7 | Units mm / in / both | Done | `packages/tokens/src/units.ts`, `tokens.test.ts` | |
| D8 | Resizable widgets, all sections resizable (SplitPane, URLs tree) | Done (code) | `SplitPane` in 11 files; `/design/urls` loaded | Drag and keyboard not exercised |
| D9 | Splash screens | Done (code) | `Splash` in 7 files | not viewed |
| D10 | Update banner tied to build id | Done (code) | 4 files; `version.json` served | not exercised |
| D11 | CI live display | Done (code) | `CiPill` and workflow_runs references in 9 files | |
| D12 | Notifications: top-right toasts, bell with search, filters, clear, open, read, dismiss, undo, persisted, cross-tab | Partial | `packages/feedback/src/Bell.tsx`, `inbox.ts`, tests pass; `adaptive.spec` toast-at-top-right passes; cross-tab uses the `storage` event (`packages/core/src/storage/events.ts:38`), no BroadcastChannel; `toast-stacking.spec.ts` fails | fix locator; verify bell by hand |
| D13 | Right-click menus, keyboard, long-press | Done (code) | `ContextMenu` 13 files, long-press 3 files | not exercised |
| D14 | Ctrl+K palette with fuzzy search | Partial | palette and `fuzzy` in 16 files; `smoke.spec.ts:27` Ctrl+K test fails (looks for a "Status" button); known bug in OPEN.md: recording Ctrl+K toggles the palette | fix test and bug |
| D15 | Undo/redo | Done (code) | `UndoToolbar` | |
| D16 | Rebindable shortcuts, conflicts, help dialog | Done (code) | `ShortcutPanels.tsx`, conflict logic in 9 files | |
| D17 | Saves local, cloud, Google Drive with status | Partial | `packages/systems/src/save/drive-api.ts` uses `drive.file`; Drive needs a client id (OPEN.md) | |
| D18 | Offline-first, one storage registry, export and delete all data | Partial | `registerKey` registry in `@blue-design/core/storage` (adaptive, audio, commands use it); `check-storage` passes; export/delete exist in 3 and 2 files; large data still in localStorage, IndexedDB used in 7 files only | confirm completeness with a test |
| D19 | Prediction with reconciliation; async ops | Done (code) | optimistic and rollback in 10 files, `async.test.ts` | |
| D20 | Debug logs, ASCII console, dev mode, experimental switch | Partial | `apps/site/src/debugLog.ts`, `packages/shell/src/console-banner.ts` (ASCII), `Menu.Settings.Debug.Developer.Label`; experimental in 4 files | |
| D21 | Audio mixer and /settings/audio | Done | live `/settings/audio` 200, Mixer in 21 files | |
| D22 | Performance window; adaptive economy mode with Undo | Done | `adaptive.spec.ts` (weak device switches to economy with top-right toast and Undo) was among the passing tests; leaf/battery icon visible in header screenshot | |
| D23 | About, Credits, Licenses, Wiki, Docs, Tests, Brand | Done | live 200 for all; licence page honestly says "no published licence, all rights reserved" (`Site.About.Licenses.Empty`); no `LICENSE` file | **Licence still undecided**, flagged |
| D24 | Tables, Gantt, mind maps, kanban, great sortable tables | Partial | components exist; `aria-sort` and `SortHeader` in `table-parts.tsx`; `nextSort` in `table-model.ts:44` toggles asc/desc and **never returns to neutral** (OPEN.md item stands) | |
| D25 | AI assistant with voice chat; automations; history compare; onboarding; ECS | Partial | `speechSynthesis` only (`packages/audio/src/narrator.ts`), **no speech recognition** in any file; automations, history, onboarding, entity code exist (10, 33, 12, 24 files); OPEN.md: AI mode needs a backend, History needs a version store | |
| D26 | Drive, Google sign-in, profile, security page | Partial | live `/api/auth/me` returns `configured:true`, so secrets are set; sign-in flow itself not exercised; `/account/sessions` returns 401 when signed out; no `/settings/security` route live (404) | |
| D27 | Charts, hierarchy and inspector, 2D/3D maps, node displays, settings | Partial | `packages/charts`, `Inspector.tsx`, `MapShell.tsx`, `NodeGraph` exist; not viewed | |
| D28 | Nice 3D with lighting, shadows, AO, tiers, AA, textures | Done (code) | `packages/three/src/Effects.tsx` (render pass, GTAO, bloom), `QualityPanel.tsx` has an `ao` tier, `StudioFloor.tsx` PBR texture and shadows; `/design/demo/3d` 200; not looked at in a GPU browser | |
| D29 | Roadmap with votes (not spoofable), Status of third parties, 404 | Done | `worker/src/routes/system/roadmap.ts:45` voter = session or server cookie, "never a client header"; live `/api/roadmap` 200, `/api/status` 200 (verdict "Cloudflare is degraded"), real 404s | I did not cast a vote on the live site |
| D30 | Link previews on every app and page | Partial | tags exist (1200x630, alt, `summary_large_image`, `og:locale`); **every wiki page shares the home `og:title`, `og:url` and `og:image`** (checked `/roadmap`, `/about/brand`, `/blog/welcome` live); local checker 26/28 (theme-color not hex, no manifest link) | Give each route its own title, url and poster |
| D31 | Blog, URL guide, sitemap, robots | Partial | live `/blog`, `/blog/rss.xml`, `/sitemap.xml`, `/robots.txt` 200; `/search`, `/settings`, `/privacy`, `/terms`, `/changelog` 404 on the live site though the guide lists them | |
| D32 | Themed scrollbars | Done | `scrollbar-color` in 3 files; `check-requirements` passes | |
| D33 | Popups: primary right, close, 24 px gap, backdrop sliders | Done (code) | `useBackdrop` in 2 files; `Dialog footer` | spacing not measured |
| D34 | Icons on buttons, mobile nav, right-click | Partial | icons yes (screenshot); mobile nav see D1 | |
| D35 | Lexend self-hosted, mono only for ids | Done | `@fontsource-variable/lexend` referenced in 3 files, no CDN (CSP is `self`) | |
| D36 | ensure-high-quality and setup-multi-agent | Partial | present: version in About, update banner, CI/deploy, bilingual READMEs, changelog, `.gitattributes`, `sync.mjs`, TEMPLATE; **missing: `launch.bat`, `setup.bat`**; dev ports fixed at 8787, not unique per app; crash reports Not checked | |

### E. Quality gates and security

| ID | Requirement | Verdict | Evidence | Gap or fix |
|---|---|---|---|---|
| E1 | One namespace, one theme store, one fuzzy, one toast, one storage layer, no duplicate public names | Done | `check-tokens`, `check-exports` (1275 public names, 30 older shared), `check-storage` pass | |
| E2 | Package layering | Done | `check-layers`: 17 packages respect layers | |
| E3 | No file over about 400 lines | Partial | 5 files above: `specs/builtin.ts` 569, `SidePanel.tsx` 404, `AutomationsUI.tsx` 404, `Settings.tsx` 403, `MapShell.tsx` 402 | |
| E4 | axe clean on every route, light/dark, 375 and 1280 | Missing | 91 of 152 axe runs fail (aria-prohibited-attr 688 nodes, label-content-name-mismatch, color-contrast 31, aria-required-parent 20); earlier handoff claimed green on 30 routes | G2 |
| E5 | Coverage floors | Not checked | `npm run coverage` not run | |
| E6 | Worker headers, CORS, CSRF/Origin, rate limits | Done | `worker/src/lib/security.ts` (nosniff, DENY, HSTS); live `/api/health` returns CSP `default-src 'none'`, HSTS, X-Frame-Options; rate limit on vote route; 6 files check Origin | CORS not reviewed |
| E7 | Admin-only writes via `ADMIN_EMAILS` | Done (code) | `worker/src/lib/system/google.ts:56` | |
| E8 | No secrets committed | Not checked | no secret scan run; `.dev.vars` is gitignored | |
| E9 | CSP report-only on static apps | Done | `site/_headers` | |
| E10 | Live health: every route 200, real 404, `/api/health`, openapi, docs, `version.json` matches latest deploy | Partial | all 200 except routes listed in D31; real 404 for unknown; **`version.json` is `99d0d04`, main is newer** | G1 |
| E11 | Known open items | see below | | |

Known open items confirmed: accent mint chosen (CLAUDE.md); licence undecided (D23); Ninajirachi quote never supplied (B1); French strings not checked by a native speaker (Not checked); table sort has no neutral third click (D24); large data in localStorage (D18); Vetos deleted from `main` (C3); shell "More" button inside `role="tablist"` still triggers `aria-required-parent` (20 axe nodes); `biome check .` had format errors (fixed); demo and builder build fine on `main` (build exit 0).

## Counts

70 verdict rows (E11 is a summary): Done 34 (12 of them by code reading only, marked "Done (code)"), Partial 27, Missing 5 (B1, B4, C3, C6, E4), Not checked 4 (B2, D5, E5, E8). Native French review and crash reports are also Not checked, inside other rows.

## Top 10 gaps

1. **G1 Deploy was broken**: 12 Deploy runs in a row failed on `biome check` (format), so the live site is stale (`99d0d04`). Fixed in `2c24e02`; confirm the next Deploy goes green.
2. **G2 Accessibility regression**: 91 axe failures locally, mostly `aria-prohibited-attr` (probably one shared component).
3. **G3 CI red** on the last 6 runs, and 3 Playwright specs are stale (smoke x2, toast-stacking).
4. **G4 Philosophy and Systems pages deleted** (owner request in the handoff) while CLAUDE.md, README and smoke test still require them; the Ninajirachi quote has no home.
5. **G5 Vetos**: the 22 cross-app decisions can no longer be answered; migration and a stale folder remain.
6. **G6 Mobile**: no bottom navigation at 375 px, many controls under 44 px.
7. **G7 Link previews**: all wiki pages share the home title, url and image; checker fails `theme-color` and `manifest`.
8. **G8 French**: page titles stay English in French mode; 70 hard-coded literals.
9. **G9 Voice chat**: speech output only, no speech input; History, Drive, AI mode wait on decisions.
10. **G10 QA tracking and review handoffs**: no status per QA finding; `main-green` review has 7 unticked boxes.

## Regressions and deleted features

Philosophy page, Systems page (`1b814fc`); Vetos app and API (`46e496f`, `74f2e76`); the a11y suite that handoffs called green is red; Playwright smoke fails after the page removals.

## Security

No secret found in the files I read; not scanned in full. Votes use a server-issued cookie or session, not a client header. Worker headers and the CSP-report-only static header are present. Google sign-in is configured live (`configured:true`); the OAuth round trip was not performed. No vulnerability found, none exercised with active tests.

## What I changed

Formatted four files (`CHANGELOG.md`, `CLAUDE.md`, `handoffs/LOG.md`, one handoff) with `biome check --write` so Deploy passes; pushed as `2c24e02`. Added this report and the verify handoffs. Everything else is reported, not fixed, because other agents own those files.
