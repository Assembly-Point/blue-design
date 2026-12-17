# W15: Autobots and Management UI study

Read-only study. Sources: `C:\Users\demersa\Documents\GitHub\autobots` (vanilla JS UI in `ui/`, Hono-style worker in `worker/`) and `C:\Users\demersa\Documents\GitHub\management` (server-rendered TS in `packages/core/src/`, Google-gated worker in `apps/worker/src/`). Files sampled by excerpt only. Worktree copies under `management/data/work/trees/` were ignored.

## 1) Inventory

Autobots (`autobots/ui/`):
- `views/settings.js`: `settingsView()`, `THEMES` (9 entries), `applyTheme()`, `currentTheme()`, `transferSection()` (export/import JSON, keys and tokens excluded), `aboutSection()`, `notifyOn`/`setNotify`, `templates()`, `LANGS`/`setLang`.
- `views/projects/table.js`: `PS` state object (sort, selection `sel`, filter `q`, `open`, `notes`), `loadStatus()` (cached read, then 3 s refresh poll), `sortTh()` with `aria-sort`, `movedLabel()`, `isArchived()`.
- `views/projects/bulk.js`, `facts.js`, `order.js`, `switches.js`: bulk fetch/pull/push, fact cells, drag order, per-project switches.
- `views/accounts.js`: account list with source labels (cli, api), add-account dialog (cookie textarea, `data-nodraft`), remove-confirm via `askDialog` (tone danger).
- `views/providers.js`, `providers-overview.js`, `usage.js`, `stats.js`, `computers.js`, `team.js`, `home.js`: further dashboards.
- `status/index.html`: standalone status page; polls `../api/health` every 5 s; shows status, version, commit, built, started, uptime; error text for 401 and unreachable.
- `views/notfound.js`: `notFoundView()`, "Page not found" with the requested name and a home button.
- `shell/palette.js`, `shell/command.js`, `shell/tabbar.js`, `shell/nav.js`: command palette and tab bar.
- `app.css` (1633 lines): dark-first tokens on `:root`, light override under `prefers-color-scheme`.

Management (`management/`):
- `packages/core/src/pageStyle.css`: shared dashboard CSS (`light-dark()` tokens, `.subnav`, `details.sec`, `section.sec > h2`, `.steps`, `.count` pill, `.banner`, `.tbl`).
- `packages/core/src/dashboard/layout.ts`: nav built from page list; Settings link hidden when read-only.
- `packages/core/src/dashboard/tables/tables.client.ts`: client mount of table renderer (`window.MgmtTable`), stat strip, hero line, jobs list.
- `packages/core/src/table/table.client.ts`, `table/ui/grid.ts`: generic table; sort buttons `button[data-sort]`, `aria-sort` on `th`, shift-click for a second sort.
- `packages/core/src/dashboard/app/state.ts`: `load()` with optional endpoints; 404 shows "not served yet" instead of hiding.
- `packages/core/src/pageSite.ts`: site nav (Dashboard, Settings, Status, Changelog) and footer links.
- `packages/core/src/pageProviders.ts`, `pageMachines.ts`, `pageStats.ts`, `pageBranches.ts`, `pageWork.ts`: page shells.
- `apps/worker/src/auth.ts`: Google OIDC, authorization code with PKCE, HS256 session cookie `mgmt_session` (7 days), `ALLOWED_EMAILS` allowlist, closed when any of four settings is missing.
- `apps/worker/src/lockedPage.ts` + `locked.css`: "This dashboard is private" card with "Sign in with Google" or "Sign-in is not set up on the server yet."
- `apps/agent/src/repos-table.ts`: agent-side repo table.

Not found in the sampled files: a roadmap page, a 404 page with suggested links (autobots shows only a home button), a Security/account page with account info, a Cloudflare-hosted status page for third-party services, or Google sign-in UI beyond the locked card. Autobots has no `.tsx` files.

## 2) How the best ones work

- Projects table (`projects/table.js`): one row per project with branch, pending push/pull, local changes, PRs and CI. Bulk actions run on ticked rows; pull is fast-forward only and push never forces. Cached data paints first, a fresh read follows.
- Management generic table (`table/ui/grid.ts`): sort state lives in the model; `aria-sort` is set on the column, and header buttons carry a tooltip explaining shift-click. Works with the server-rendered page.
- Status page (`status/index.html`): tiny, no framework, one `tick()` every 5 s, error copy distinguishes "Sign in first", "Server not reachable", and HTTP status. Clear dot indicator.
- Settings theme grid (`settings.js`): each theme is a card with a three-colour swatch (`colors`), a name and a one-line note. Choice persists in `localStorage`.
- Locked page (`lockedPage.ts`): one sentence of reason, one button; the server-side fallback text covers the "not configured" case.
- Auth (`auth.ts`): fail-closed defaults, stateless HS256 session, PKCE, identity-token signature check against Google JWKS. Good security model, easy to reuse.

What makes them good: fast first paint from cache, honest errors, confirm dialogs for destructive actions (`askDialog` with `tone: 'danger'`), and explicit "why" text on disabled actions.

## 3) Flaws and what to avoid

- Autobots `app.css` mixes two token systems: `--bg/--fg/--accent` and `--c1/--c2`. Hard-coded `#21262d`, `#30363d`, `#238636` appear alongside variables.
- Management `pageStyle.css` hard-codes `#1f883d`, `#fd8c73`, `#f0f6fc` inside `header.top` rules, which bypass the `light-dark()` tokens.
- Autobots 404 page shows only a home button; no search or suggested pages.
- Status page is a single-service health check (`/api/health`), not a list of third-party services. It has no history and no incident view.
- Accounts view: a pasted session cookie is typed into a textarea and not masked. Avoid by using `type="password"` or a masked field.
- Themes are many (9) and named by joke (`Brushed Toaster`, `Beige Brick Box`). Owner likely wants fewer.
- Sort on Autobots `sortTh()` is wired to a click, but keyboard focus on headers is not explicit in the sampled code.
- Management sign-in: lockedPage does not show which Google account was refused; `NotAllowedError` path is not surfaced to the user in the sampled code.

## 4) Design tokens seen

Autobots (`ui/app.css`, dark default):
- Colors: `--bg #0d1117`, `--subtle #161b22`, `--inset #010409`, `--border #30363d`, `--border-m #21262d`, `--fg #e6edf3`, `--muted #8d96a0`, `--accent #2f81f7`, `--accent-bg #388bfd1a`, `--success #3fb950`, `--danger #f85149`, `--attn #d29922`, `--done #a371f7`, `--green #238636`, `--green-h #2ea043`.
- Shadow: `--shadow: 0 8px 24px #010409b3`.
- Fonts: `--sans` (system UI stack), `--mono` (Cascadia Code, SF Mono, Consolas).
- Radii: `--r-xl` used in status page; other radii not sampled.
- Type scale: `--fs-2xl`, `--fs-lg`.

Management (`pageStyle.css`):
- Colors via `light-dark()`: `--bg #ffffff / #0d1117`, `--fg #1f2328 / #f0f6fc`, `--line #d1d9e0 / #3d444d`, `--muted #59636e / #9198a1`, `--accent #0969da / #4493f8`, `--ok #1a7f37 / #3fb950`, `--warn #9a6700 / #d29922`, `--bad #d1242f / #f85149`, `--chip #eff2f5 / #151b23`, `--head #f6f8fa / #151b23`, `--bar #24292f / #010409`.
- Radii: 6px for panels and buttons, `.55rem` for inputs, 2rem for count pills.
- Spacing: `main` padding `1.25rem 1.5rem`, `max-width: 80rem`; gaps `.5rem`, `.75rem`, `1rem`.
- Font: `-apple-system, "Segoe UI", "Noto Sans"`; base 14px / 1.5.

## 5) Port to React

Components and props:
- `ThemePicker({ themes, value, onChange })`: `themes: { id, name, note, colors? }[]`; state in Zustand `prefs.theme`, persisted to `localStorage`.
- `ProjectsTable({ rows, sort, onSort, selection, onSelect, filter })`: TanStack Table; sort headers with `aria-sort`, `<button>` inside `<th>`, shift-click second sort. State: sort and selection in Zustand, data via TanStack Query with `staleTime` 20 s and a refetch while `refreshing`.
- `BulkBar({ selectedCount, actions, onRun })`: fetch, pull (ff-only), push (no force); disabled actions show a reason.
- `StatusPage()`: `useQuery(['health'], fetchHealth, { refetchInterval: 5000 })`; `StatusRow({ label, value })`; error copy per status code.
- `NotFound({ path, onHome })`: shows the requested path plus links (add suggestions here; autobots has none).
- `LockedPage({ reason, signInHref })`: renders the sign-in button or "not set up" text.
- `AccountsList({ accounts, onRemove })`, `AddAccountDialog({ onSave })` with a masked credential field.
- `ConfirmDialog({ tone, title, message, confirmLabel, onConfirm })`: replaces `askDialog`.
- `Subnav({ items, activeId })`, `Section({ title, count, open, children })` (replaces `details.sec`).

Behaviour to keep: optional endpoints show "not served yet" on 404; `aria-sort` on every sortable header; confirmation before any remove.

## 6) Variants worth offering

1. `Tidy Table`: keep the current dense table (sort icons, sticky first column, row ticks).
2. `Cards Grid`: each project as a card with status chips; table as a secondary view.
3. `Status Board`: multi-service status page listing third-party services (GitHub, Cloudflare, Google) with uptime bars and incident list, which the owner asked for.
4. `Terminal Dark`: dark-only, mono-first dashboard using `--mono` for numbers and paths.
5. `Glass Settings`: settings as a left list with right-side panels, theme picker as swatch cards only (drop the joke names).
