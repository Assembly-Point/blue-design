# W08: Blue List backend, UI components and patterns (read-only study)

Source: `C:\Users\demersa\Documents\GitHub\blue-list` (HEAD c2c1d197). Read via Grep/Glob and excerpts. Nothing modified.

## 1) Inventory

Backend (two Workers):
- `worker/index.js`: site Worker for bluelist.io. Static assets from `dist/` via `ASSETS`. Routes `/app`, `/app/*`, `/roadmap/api/*` to `env.DATA` (service binding to `trello-sheet-sync`). `/docs` redirects or serves `documents.html`. Chunk 404s are sent with `cache-control: no-store`.
- `wrangler.jsonc` (site): `run_worker_first` list, `not_found_handling: "404-page"`, `limits.cpu_ms 5000`.
- `workers/trello-sheet-sync/src/index.js`: data Worker router. Header comment lists routes. Auth: `x-sync-secret` header, except webhook and `/health`. CORS via `ALLOWED_ORIGINS`.
- `workers/trello-sheet-sync/src/work/auth.js`: Google OIDC code flow with PKCE. `startGoogleSignIn(env, url, app, connect)`, `WORK_APP` (`/work`, allowlist `WORK_ALLOWED_EMAILS`), `OPEN_APP` (`/app`, any verified account). Session cookies, `SESSION_DAYS = 60`, Drive scope `drive.file` asked only when a save is enabled.
- `workers/trello-sheet-sync/src/work/api.js`: `rpc(env, request)` emulates a Trello-style `t.get/set/remove` call. `getSnapshot`, `dropSnapshot`, `boot`, `proxyTrello`, `changes(env, since)`.
- `workers/trello-sheet-sync/src/work/store.js` (449 lines): `WorkStore` Durable Object, SQLite. `getValue`, `setValues`, `exportAccount`, `connectionView`, `roadmapApply`.
- `workers/trello-sheet-sync/src/work/status.js`, `src/statut.js`: status and Statut category logic.
- `workers/trello-sheet-sync/src/roadmap.js`: public roadmap (`GET /roadmap/api/ideas`, `POST /roadmap/api/ideas`, `POST /roadmap/api/ideas/<id>/vote`). Pure logic, `SEED` ideas, `STATUSES = idea|planned|progress|done`, `LIMITS { title:120, body:600, ideasPerVoter:5 }`.
- `workers/trello-sheet-sync/src/work/automations/*`: engine, scheduler, crypto, routes.
- `workers/trello-sheet-sync/src/work/calendar.js`, `drive-import.js`, `drive-folder.js`, `google.js`, `native.js`.
- `openapi.json` (root, 2.4 KB) served at `/openapi.json`, linked from `components/about/about-status.js`.

Shared UI (`components/shared/`, about 110 files). Read and cited:
- `connection.js` (`window.Connection`): online state, `isNetworkError`, `onChange`, offline indicator (`cn-offline`, icons `unlink` and `loader-2`), drafts in localStorage under `cerveau.draft.<key>`.
- `setup-i18n.js` (`window.SetupI18n`): `fr` and `en` objects, `detect(navigator)` returns `fr` if the language starts with `fr`, otherwise `en`.
- `lang-switch.css`: `.tp-lang` segmented FR | EN switch.
- `command-palette.js` (`CommandPalette.attach({cards, onCard, actions, isBusy})`): Ctrl+K, built on `LinearPick`.
- `mobile-nav.js` and `mobile-nav.css` (`window.MobileNav`): under 761 px, bottom bar (`PRIMARY = notes, dashboard, table, kanban, assistant`, max 5) plus a "Plus" sheet (`role="dialog"`, `aria-label="Plus"`). Prefs in localStorage `bluelist.mobileNav.v1`.
- `side-panel.js` (`window.SidePanel`): left panel with header, search, resize handle, width per panel `tp-side-width:<key>`, MIN 200, MAX 520, DEFAULT 264.
- `task-panel.js` (`TaskPanel.fill(target, opts)`) and `task-focus.js` (`TaskFocus.open({t, cardId, name, onChange, onToast, onGone, isolate, mentions})`, `close`, `dock`): the one card editor.
- `trello-confirm.js`: confirm and multi-choice dialogs (Trello popup pattern, with fallback).
- `notices.js` (`window.TpNotices`): notification bell, one list for the app.
- `tokens.css`: colour, radius, font tokens. `themes.css` overrides per skin.
- `settings-index.js` (`window.SettingsIndex`): fuzzy index of settings (typos, accents).
- `context-menu-core-menu.js`: Levenshtein fuzzy search helper and `fold()` accent stripping.
- `draft`, `debug-log.js` (console log in localStorage, `MAX_LINES`).
- `assistant-dock.js` and `assistant-dock-prefs.js`: dock with saved open state and height.
- `view-tabs.js`, `view-shell.css`, `page-toolbar.js`, `back-button.js`, `skeleton.js`, `touch-base.css`.
- `demo-blueberry.js`, `demo-blueberry-data.js`, `demo-panel.js`: demo data.

Pages and components (top level, read by name):
- `roadmap.html` and `components/roadmap/roadmap-ui.js` (+ `roadmap-model.js`, `roadmap-ui.css`): tabs, status filter, sort, all in URL (`?tab=&status=&sort=`). Voter id in localStorage.
- `components/about/about-status.js` (`AboutStatus`): "État" section, calls `GET /app/api/status`, states `ok|warn|down|unknown` (En service, Perturbé, En panne, Inconnu).
- `workers/.../src/work/status.js`: `SERVICES` probes (Cloudflare, Google Workspace, Trello) with a `page` link, 60 s cache per isolate, 6 s timeout.
- `404.html`: "Page introuvable" card, "Se connecter" button, "Accueil" link, ASCII blueberry comment, auto-redirect to `/app/` if `/app/api/me` is OK.
- `components/keep/*` (keep-ui, keep-ai with `reason` offline / no-provider / failed).
- `components/statut/statut-match.js` and `workers/.../src/statut.js`: list name to Statut category.

## 2) How the best ones work and why they are good

- **Connection (`connection.js`)**: one module answers "is the network down". `isNetworkError` separates a failed request from a server answer (409, 404). Offline is an icon plus spinner, not a sentence. Drafts are saved locally until the server confirms.
- **Mobile nav**: reads the tabs `ViewTabs` already built, so new views appear without new code. One navigation code path (clicks the existing tab). Pref store lets the user reorder and hide.
- **Settings index**: each Settings card is a row `[id, section, title, icon, keywords]`. Search matches typos and accents and the French and English words.
- **Roadmap**: state is in the URL, votes are one per anonymous browser id, and the API has a pure-logic module that runs in Node tests. Seed ideas are in code.
- **About status**: the server does the probing, the client only renders. Summary verdict ("Le serveur a un problème") is derived from the worst state. Latency shown per service.
- **OIDC sign-in**: PKCE, nonce, signed `state` JWT carrying `purpose` (signin or connect), `prompt: select_account` for sign-in and `consent` only for Drive. Claims checked without fetching signing keys (comment says so).
- **Rate guard**: `cpu_ms` limits, status cache, chunk 404 with `no-store`.

## 3) Flaws and what to avoid

- **Duplicated logic**: `workers/.../src/statut.js` is a "Condensed port of components/statut/statut-match.js". Two copies of the same aliases. Avoid: one source, imported.
- **Hard-coded strings outside i18n**: `404.html`, `roadmap.js` SEED titles, `status.js` SERVICES roles, `about-status.js` labels, `mobile-nav.js` "Plus" and "Chercher" are literal French. `SetupI18n` exists but is only used by the setup guide. Avoid.
- **404 page leaks auth state**: it probes `/app/api/me` to decide where to redirect. Also `body.checking main{visibility:hidden}` with a 4 s timeout fallback, so a slow network shows the page late.
- **Mixed Trello and Worker code**: the Worker imports Trello helpers (`trello.js`, `sync.js`) and `work/` has its own routing. Two router styles (`index.js` string checks and `handleWork` sub-routers).
- **Large single files**: `popup.html` is 335 KB, `settings.html` 97 KB, `workers/.../sync.js` 720 lines, `store.js` 449 lines. AGENTS.md asks to split above about 400 lines.
- **Comments with mojibake**: `context-menu-core-menu.js` line 295 shows `в”Ђв”Ђ` (UTF-8 read as CP1252). Avoid; check file encoding.
- **Offline is a single-device draft**: drafts are localStorage keyed by `key`, cleared only on confirm. No queue across tabs.
- **Global `window` objects everywhere** (`window.Connection`, `window.MobileNav`, `window.SidePanel`, `TaskPanel`, etc.). Works, but no module boundary.

## 4) Design tokens seen

- Font: `Lexend`, fallbacks `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (`tokens.css`).
- Light: `--tp-bg #ffffff`, `--tp-surface #ffffff`, `--tp-surface-subtle #f1f2f4`, `--tp-text #172b4d`, `--tp-text-muted #56637a`, `--tp-border #091e4224`, `--tp-primary #0c66e4`, `--tp-primary-hover #0055cc`, `--tp-success #216e4e`, `--tp-success-bg #dffcf0`, `--tp-danger-text #ae2e24`.
- Dark: `--tp-elev-0 #1d2125` to `--tp-elev-4 #38414a`, `--tp-text #f7f8f9`, `--tp-primary #579dff`, `--tp-success #4bce97`, `--tp-success-bg #1c3329`.
- Radius: `--tp-r-ctl 8px`, `--tp-r-panel 12px`. 404 page uses 20px card, 12px buttons.
- Shadow: `--tp-shadow: none` (flat).
- Other: status page uses `--bg #f3f6fa`, `--line #091e4224`, `--muted #626f86`.
- Spacing: not tokenised; literal px in CSS (e.g. 36px 24px padding on 404, 56px mobile bar, 48px top bar, 380px max width).

## 5) Port to React notes

- `Connection` to `useOnlineStatus()` hook (`navigator.onLine` plus `online`/`offline` events) and `useDraft(key)` with TanStack Query `onMutate` for drafts. Props: none. State: online boolean, draft map in localStorage.
- `MobileNav` to `<MobileNav views primary onPick />` with `<Sheet open onClose>`. State: prefs `{bar, hidden, order}` in localStorage, `sheetOpen`. Hook `useMediaQuery('(max-width: 760px)')`.
- `SidePanel` to `<SidePanel title actions onCreate search defaultWidth storageKey />`. State: width (persisted), query.
- `TaskPanel` / `TaskFocus` to `<TaskPanel task onChange onClose isolate />`. State: draft fields, save queue (Zustand + TanStack Query mutations).
- `CommandPalette` to `<CommandPalette cards views actions onPick />` opened by Ctrl+K hook. State: query, active index. Fuzzy: port `levenshtein` and `fold` to `lib/fuzzy.ts`.
- `RoadmapPage` to route `/roadmap`, search params `tab`, `status`, `sort`. TanStack Query for `/roadmap/api/ideas`. Component `IdeaCard` props `{idea, votes, voted, onVote}`.
- `AboutStatus` to `<ServiceStatus report />`. Query with `staleTime: 60_000`.
- `NotFound` to route `*` in React Router. Keep the auth probe as a hook `useSession()`.
- `I18n`: `useT()` over `SetupI18n` style objects `{fr, en}`, language from `navigator.language`, `LangSwitch` props `{value, onChange}`.
- Worker side: Hono route `/roadmap/api/*` with Zod schemas for `ideas` POST body (`title` 120, `body` 600). Keep `roadmap.js` pure logic and test in Vitest.

## 6) Variants worth offering

1. **Bottom bar with sheet (current)**: five primary tabs plus "Plus" sheet on phones.
2. **Command-first**: no bottom bar, Ctrl+K palette as the only navigation on phones.
3. **Left rail with collapse**: side panel collapsing to icons instead of a sheet.
4. **Inline offline strip**: a single thin banner replacing the broken-link icon.
5. **Roadmap as Kanban columns** (idea, planned, progress, done) instead of tabs and status filter.
