# Apps and what Blue Design must cover

Measured on 2026-12-19 from the app repositories on Alex's PC (tracked source files only, no tests, vendored or minified files). This fills the gap left by the first swarm rounds, which had no access to the apps. Worktree copies (`Right-*`, `YACHT-land`, `Laser-circles`, `storage-no-ellipsis`) are left out.

## What the apps use today

Right, home (since 2026-12-19), Self and weather (both since 2026-12-20) use Blue Design. Right does so through a git submodule (`vendor/apds`) with npm workspaces for core, i18n, tokens and ui. A search for `@blue-design` and `--ap-` in blue-list, storage, Hexalt, Cards, autobots, home, weather and YACHT found nothing when this was measured.

Third-party UI libraries to replace are fewer than "10+". Most apps are hand-made, so the work is mainly replacing local components, not removing packages.

| App | Stack | Third-party UI to replace | Keep (no Blue Design equivalent needed) | Size |
| --- | --- | --- | --- | --- |
| Right | React 19, Vite, Hono | none | debate player, calm scenes | done in part: bump the submodule |
| Self | React 19, Vite, Firebase | none | | done in part |
| home | React 19, Vite | none (Astryx and StyleX removed 2026-12-19) | | done in part |
| weather | React 19, Vite | none | maplibre | done in part |
| ranker | Next 16, React 19, Tailwind 4 | recharts, framer-motion, class-variance-authority, tailwind-merge | | M |
| practice-pitch-perfect | React 19, Vite, Capacitor | none | audio pitch engine | M |
| storage | React 19, Vite | `@phosphor-icons/react` | maplibre, three, barcode scan, label printing | L |
| YACHT | React 19, Vite | framer-motion, own `@yacht/ui` | chess engine and board | L |
| Laser | React 19, Vite | none | toolpath preview (three) | L |
| Cards | React 19, Electron | none | three, marker detection | L |
| Hexalt | Next 16, React 19, Tailwind 4 | `@base-ui/react`, shadcn, class-variance-authority, tailwind-merge | `@xyflow/react`, three board | L, 602 component files |
| Folding | vanilla JS | none | three, fold editor | L, not React |
| Blue List | vanilla JS | none | Trello Power-Up, assistant | L, not React |
| Chess | vanilla JS | none | camera vision, stockfish, three | L, not React |
| Autobots | vanilla JS | none | | M, not React |
| Assembly Point | vanilla JS and canvas | none | galaxy canvas | M, not React |

Size is a judgement from the file counts and the specialised parts, not a time estimate. vvd-tray is WPF, so it can take the colours but not the components.

## Controls found per app

Number of matches in the source, counted with a text search. `title` counts `title=` attributes and props, so part of them are component props and not hover tips.

| App | select | radio | title | dialog | tablist | date | drag | table |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Right | 1 | 11 | 90 | 1 | 1 | 0 | 0 | 1 |
| Storage | 4 | 5 | 166 | 11 | 0 | 2 | 6 | 7 |
| Weather | 0 | 0 | 41 | 0 | 1 | 0 | 0 | 0 |
| Hexalt | 16 | 11 | 149 | 11 | 5 | 0 | 28 | 11 |
| Cards | 0 | 5 | 95 | 5 | 3 | 0 | 15 | 10 |
| Chess | 8 | 0 | 0 | 3 | 0 | 0 | 4 | 0 |
| YACHT app and kit | 11 | 13 | 198 | 4 | 2 | 7 | 0 | 6 |
| home | 1 | 1 | 1 | 3 | 0 | 0 | 0 | 0 |
| ranker | 0 | 0 | 4 | 1 | 0 | 0 | 0 | 0 |
| Laser | 19 | 5 | 91 | 7 | 2 | 0 | 2 | 5 |
| practice-pitch-perfect | 1 | 0 | 3 | 1 | 0 | 0 | 0 | 1 |
| Self | 0 | 5 | 7 | 3 | 3 | 3 | 6 | 1 |
| Autobots | 1 | 0 | 4 | 12 | 0 | 0 | 1 | 0 |
| Blue List | 5 | 0 | 10 | 10 | 0 | 0 | 60 | 5 |
| Folding | 28 | 12 | 109 | 10 | 2 | 0 | 18 | 6 |
| Assembly Point | 0 | 4 | 3 | 1 | 0 | 0 | 2 | 10 |

Reading of the table:

- Select, RadioGroup and Tooltip are wanted by most apps. They are in PR 241, 244 and 250.
- Dates appear in three apps only (YACHT 7, Self 3, Storage 2), so a date picker is worth less than it looked.
- Five of the sixteen apps are not React. Components alone cannot reach them: they need `packages/tokens/src/tokens.css` and plain CSS versions of the basic controls.

## Built app size (JS, gzip)

Read from the `dist` folder already on disk; nothing was rebuilt, so old dates may not match the source.

| App | Built | JS gzip |
| --- | --- | ---: |
| Blue Design site and builder | 2026-12-19 | 2,424 KB |
| Right | 2026-12-19 | 262 KB |
| Laser | 2026-12-18 | 563 KB |
| Cards | 2026-12-06 | 839 KB |
| Hexalt | 2026-12-05 | 3,148 KB |
| YACHT | 2026-12-01 | 404 KB |
| home | 2026-11-13 | 199 KB |
| Storage | 2026-11-07 | 1,351 KB |

`packages/ui/src/vvd-icons.json` (192 KB of source) is imported from the ui entry point and is the first thing to split.

## Order

1. **Right: bump the submodule.** It pins `a1b109f`, 21 commits behind `main` today. Reference app for React.
2. **home.** Small, and the only app on Astryx: it removes three packages in one move.
3. **Self, then weather.** Small React apps with nothing to unwind. Done 2026-12-20, see the ledger.
4. **Autobots with tokens only.** Reference app for the vanilla apps, before Folding, Blue List and Chess.
5. **ranker**, once Blue Design charts cover its recharts views.
6. **Storage, YACHT, Laser, Cards, Hexalt** screen by screen.

An app moves to the next stage only when its screens match side by side (phone and desktop, light and dark) and its own tests pass. Its old package is removed last.

## Ledger

| App | Stage | Old UI packages removed |
| --- | --- | --- |
| Right | partly on Blue Design | 0 |
| home | Button, Badge, EmptyState, Skeleton, tokens and theme on Blue Design, as vendored tarballs (home `7fc194c`). Its switch, segments, sliders, dialogs and toasts are still its own. JS gzip 201 KB to 139 KB | 4 (`@astryxdesign/core`, `theme-neutral`, `cli`, `@stylexjs/stylex`) |
| Self | 60 buttons, spinner, theme picker, tokens and theme, as vendored tarballs (Self `8c5045b`). Selects, fields, menus and dialogs are still its own. 100 pictures compared. JS gzip 185 KB to 210 KB, CSS 15 KB to 35 KB | 0, it had none |
| weather | Button, icon button, segments, tokens and theme, as vendored tarballs (weather `9e501cf`). Rows, tiles, chips, dock and charts are still its own. 80 pictures compared. JS gzip 151 KB to 175 KB, CSS 9 KB to 29 KB | 0, it had none |
| All others | not started | 0 |

## What the home move taught

- An app outside this repo installs the output of `scripts/build-packages.mjs` with `npm pack`. A private git submodule would need an extra token in the app's CI.
- Without Tailwind of its own, an app needs `@tailwindcss/vite`, `@import "tailwindcss" source(none)` and one `@source` line on `@blue-design/ui/src`.
- `--ap-*` can point at the app's own colours, so the look does not change on the day of the move.
- Wrap the app in `I18nProvider` with its own language, or built-in words (a busy button's label) stay French.
- An app with no UI package to remove gets about 25 KB (gzip) of script and 20 KB of CSS heavier. `ui` is one bundled file, so `@source` cannot be narrowed to the controls in use; splitting it is the fix.
- An app with plain CSS should import Tailwind's theme and utilities without its reset, put `white-space: normal` back on buttons that hold sentences, and check its class names against Tailwind's (Self had its own `.ring`).
- The global focus ring doubles on fields that already show focus with their border: exclude those.
- Set `data-mode` wherever the app sets its own theme, resolved to light or dark when the choice is "system".
- Segments are radios with arrow keys. Tests that looked for `tab` need `radio`.
- Pack `packages/<name>/dist`, not the package folder.
- Missing in Blue Design: a Button that waits for an async action, and a Button that is a link.

## Not checked

- `vvd-*` apps other than vvd-tray, and `management`: no UI inventory yet.
- Except for home, Self and weather, screens were not compared side by side; everything here comes from source files.
