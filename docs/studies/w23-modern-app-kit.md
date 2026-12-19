# Modern app kit: Chess vs Blue Design (2026-12-19)

What a modern web app is expected to ship, what Chess already does, what Blue Design gave every app before this study, and what this study added. Chess was read at Assembly-Point/Chess (main, read-only).

## 1. Head, favicon and link previews

| Practice | Chess | Blue Design before | Now |
|---|---|---|---|
| og: and twitter: cards, 1200x630 image with alt, locale | yes | yes (`@blue-design/meta`, per-route head rewrite) | same |
| Full icon set: ICO, PNG sizes, apple-touch, maskable, mask-icon, msTile | partial (6 PNG via sharp) | yes, but fixed to the Blue Design brand (`icons.ts`) | same; per-app factory still open |
| theme-color for light and dark (`media`) | yes | one colour | two tags, `themeColorLight` |
| `color-scheme`, `application-name` | yes | no | yes |
| iOS web app tags (capable, title, status bar) | yes | no | yes; status bar `default` (black-translucent needs `viewport-fit=cover`) |
| JSON-LD `WebApplication` | yes | no | yes, `<` escaped so the script cannot be closed early |
| Manifest id, description, lang, categories, display_override | partial | name and icons | yes |
| Theme-following and seasonal favicon | yes | no | `syncSeasonalIcon`, `seasonOn`, `?season=` preview |
| Unread badge on the tab icon | no | no | `withBadge` |
| llms.txt and crawler summary | yes | no | open |
| apple-touch-startup-image, manifest shortcuts and screenshots | no | no | open |

## 2. Footer

Blue Design's `Footer` already covers version, build age, commit, API health and links. Only gap: a CI-run chip inside the package (the site has `BuildCi`, which needs a token). Already in OPEN.md.

## 3. Brand page

Chess has none. The site had a page wired to its own constants. Now `BrandPage` in `@blue-design/shell` takes one `BrandKit` (logo, marks, colours, typefaces, files): logo on dark and light stages, copy-a-colour, type specimens, SVG and in-browser 1024 px PNG download (`renderSvgToPng`). The site's /about/brand uses it.

## 4. Splash

Chess: a 3 s branded intro, first-run only, skipped on hot reload, build age, a short sound. Best practice is the opposite of a timed intro: paint something from the first bytes and never make a fast load wait. Added: `bootSplash` Vite plugin (icon, name, bar, light/dark, 15 s reload link, no script needed), and the React `Splash` skips on any key or tap and can show the build. A separate splash preview page was not built: the boot splash is visible on any slow load, and `bootSplashHtml` renders it in tests.

## 5. Performance panel

Chess: pause, copy report, trace export, long tasks, budget. Added to `PerfPanel`: Pause, Copy report (`perfReport`), Save trace (`toChromeTrace`, opens in DevTools or Perfetto), long tasks (`watchLongTasks`), share of frames over budget. Open: flame zoom and minimap, sortable node table, baseline delta, timing overlay on graph nodes.

## 6. Node system

Blue Design already had auto-layout, minimap and validation. Added bypass (Chess and every node tool have it): `setBypass`, `setGroupBypass`, menu item, Ctrl+B, faded node. Open: a group menu to bypass a whole group from the UI, timing overlay, previews hidden by cost.

## 7. Open, save, backup

Chess: versioned file with migrations, File System Access save-in-place, autosave, crash recovery, recent files. Added to `@blue-design/systems`: `defineDocFormat` (versioned, migrations, refuses newer files with a reason), `openDocument` and `saveDocument` (in-place in Chrome and Edge, download elsewhere), `createRestorePoints` (reasoned, deduped, quota-safe), `createCrashGuard`, `createRecentFiles`. Open: a File menu and recovery notice wired in an app, and their storage keys registered in `storage-keys.ts`.
