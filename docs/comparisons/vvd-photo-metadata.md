# vvd-photo-metadata (Photothèque) vs Blue Design

Source: `vvd-photo-metadata`, `src/vvd_photo/web/static/` (vanilla CSS and JS: `style.css` 23.7k lines, `themes/*.css`, `theme-core.js`, `search-instant.js/.css`, `app.js` 41k lines). Audit date 2026-12-21, spot-read, not exhaustive. Blue Design is the more complete system; the port is deliberately small.

## Gap table

| Concept | Source path | Blue Design status | Verdict | Why |
| --- | --- | --- | --- | --- |
| Semantic token contract (bg, text, border, status) | `themes/default.css` 20-110 | Already covered (`--ap-*` in `tokens.css`, with contrast pairs and tests) | Skip | Same model, Blue Design's is stricter (WCAG pairs, `light-dark()`). |
| `color-mix()` derived tints | `themes/_kit.css` 20-120 | Already covered (components mix `--ap-white`, `--ap-black`, accent) | Skip | Same technique. |
| Two-axis theming (style x mode, `data-mode`) | `theme-core.js` 166-232 | Already covered (`data-skin` x `data-mode`, auto follows the OS) | Skip | Blue Design also has custom colours and skins. |
| Low-specificity `:where()` theme-kit layer | `themes/_kit.css` | Not needed | Skip | Blue Design themes through tokens and Tailwind utilities, not selector-per-component CSS. |
| Frosted glass elevation | `style.css` 57-110 | Already covered (`Glass.tsx`, `--ap-blur`, `--ap-surface-fill`) | Skip | |
| Theme apply vs persist (hover preview) | `theme-core.js` 240-440 | Already covered (`ThemePicker`, `theme.ts`) | Skip | |
| Skeleton shimmer | `style.css` 1916-2050, `press-skeleton.css` | Already covered (`Skeleton`, `Shimmer`, presets) | Skip | Source hardcodes `#fff`. |
| Promise confirm dialog | `app.js` 1940-2010 | Already covered (`Confirm`, `Prompt`, focus trap) | Skip | Source has inline z-index 10000. |
| Toast container | `app.js` 1923-1935 | Already covered (`ToastHost`, queue, undo) | Skip | Source has no `aria-live`. |
| Keyboard tooltip with `kbd` parts | `app.js` ~38900, `style.css` 6444 | Already covered (`Tooltip`, `kbd` in `PaletteParts`) | Skip | |
| Dual range slider | `search-instant.js` 861-1031 | Already covered (`RangeSlider`) | Skip | |
| Resizable rail shell | `style.css` 1430-1660 | Already covered (`SplitPane`, `SidePanel`) | Skip | Source relies on `!important` walls. |
| Command palette | not found | Already covered (`Palette`) | n/a | The source has none. |
| URL state with replace vs push discipline | `search-instant.js` 126-142, `app.js` ~7320 | Partial: `replaceState` repeated by hand in `use-data-table.ts`, `ViewTabs`, `Gantt`, `RulesPage`, no shared rule or hook | Port | One tested rule (skip identical, replace while typing, push on commit) removes the copies. `packages/ui/src/urlState.ts`, `useUrlState.ts`. |
| Stale-while-refreshing results | `search-instant.js` 79-146, `search-instant.css` 94-106 | Missing | Port | Old results stay, dim only after 180 ms, so quick answers never flash. `useStaleResults.ts`. |
| Search operator chips (`key:value`) | `search-instant.js` 149-205 | Missing (`SearchBox` has fuzzy only) | Adapt | Domain keys removed, quoted values, unknown keys stay free text. `commands/src/searchOperators.ts`. |
| Tri-state tree checkbox | `search-instant.js` 861-1031 | Partial: `Checkbox` has `indeterminate`, no tree model | Adapt | Pure model derives parent state from leaves. `ui/src/treeCheck.ts`. The string-HTML renderer is not ported. |
| Everything-style sortable details table | `search-instant.js` 386-545 | Already covered (`use-data-table.ts`, `SortHeader`) | Skip | Sort there is server-side and business-bound. |
| Boot skeleton gate (`html:not(.app-ready)`) | `press-skeleton.css`, `index.html` | Already covered (`Splash`, `loadPhase`) | Skip | |
| Pipeline stage colours with `currentColor` glow | `style.css` 6640 | Partial: `--ap-chart-1..8` | Skip | Glow decoration breaks the "no decorative glow" rule. |
| Inline ghost-text autocomplete | `inline-complete.js` | Partial: `Combobox` | Skip | Not audited in depth; revisit. |

## Skipped on purpose

Hardcoded brand colours (terracotta, Win98 and macOS skins, `theme-sounds.js` chimes), 16 theme files that repeat one token set, the `--t-*` component layer, the doubled `:root:root` specificity hack and 55 `!important`, `i18n.js` French business copy, `app.js` and `style.css` monoliths, and all photo, face, subtitle and council business logic. The source has no spacing scale, no z-index scale, no motion tokens and no breakpoint tokens; Blue Design already has all four, so there are no tokens to port.

## Parity checklist (what the photo app needs later to move onto Blue Design)

- [ ] Stack gap: Blue Design is React + Tailwind + TypeScript; Photothèque is server-rendered HTML with vanilla JS (`app.js`, `style.css`, FastAPI). Parity means a React front end (Vite) that talks to the FastAPI JSON API, or embedding Blue Design's built web components per page. Decision needed (below).
- [ ] Map the semantic tokens one to one: `--bg-base` to `--ap-bg`, `--bg-surface` to `--ap-surface`, `--text-main` and `--text-muted` to `--ap-text` and `--ap-text-muted`, `--border-subtle` and `--border-strong` to `--ap-border` and `--ap-border-strong`, `--accent-primary` to `--ap-accent`, `--success`, `--warning`, `--danger` to `--ap-ok`, `--ap-warn`, `--ap-danger`, `--hover-bg` and `--press-bg` to `--ap-hover` and `--ap-press`, `--radius-sm/md/lg/full` to `--ap-radius-sm/md/lg/pill`, `--shadow-*` to `--ap-shadow-*`, `--font-mono` to `--ap-font-mono`.
- [ ] Skins: the app's 16 themes become `data-skin` blocks in `skins.css` (token overrides only, each checked by `skins.contrast.test.ts`). Terracotta default becomes a skin, not a fork.
- [ ] Replace the `--stage-*` palette with `--ap-chart-1..8` or a documented skin extension.
- [ ] Replace the `:root:root` and `!important` blocks: they disappear once components read tokens.
- [ ] Adopt `useUrlState`, `useStaleResults`, `parseSearchOperators` and `treeCheck` for instant search and the filter tree (the logic already matches `search-instant.js`).
- [ ] Add a global `prefers-reduced-motion` rule (the source handles it in 4 places only); Blue Design already provides it.
- [ ] Add a spacing, z-index and motion token pass to the photo CSS before any migration; the source uses raw px and integers 0-90 plus inline 10000.
- [ ] Dependencies: React 19, Tailwind 4, Vite, `@blue-design/ui`, `@blue-design/tokens`, `@blue-design/commands`; self-hosted Lexend (no CDN).
- [ ] Breaking API differences: string-HTML templates become components; `window.PlacesUrl` becomes `useUrlState`; `showAppDialog()` becomes `Confirm`/`Prompt`; the `.toast` container becomes `ToastHost`.
- [ ] French first, Québec typography, and `i18n.js` keys moved to `packages/i18n` catalogs.

## Open decisions

1. Migration path for the photo app: full React rewrite of its front end, or page-by-page embedding. This repo is not changed yet, per the request.
2. Is the app's terracotta paper look a Blue Design skin (recommended) or retired in favour of mint?
3. Search operator syntax (`key:value`, quotes): keep as is for parity, or follow whichever syntax Blue Design's `SearchBox` should standardise on?
4. Should `SearchBox` consume `parseSearchOperators` and `useStaleResults` now (small follow-up PR), or stay opt-in until a second app needs it?
