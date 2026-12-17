# French fix: pages, titles, hard-coded labels
## Asked
Make French complete and correct across the site and every package: h1 of Elements, Components, URL structure and Roadmap in fr; hard-coded literals into catalogs (empty `check-i18n.baseline.json`); missing Security keys; document titles of `/design/` and `/design/about/brand`; Quebec typography.

## Plan
- [x] Worktree `agent/fr` (apds-fr), typography fixes in catalogs (`?`, `;`, typographic apostrophes)
- [x] Hard-coded literals: charts, three, plus demo files in charts, three, data, commands, feedback, shell (70 to 0, baseline emptied)
- [x] Site: Elements, Components, Roadmap, Status, Urls (heading and lead), NotFound, ComponentGallery, popups list, document titles
- [x] Security keys: all `Menu.Settings.Security.*` used in code are defined in fr and en (no missing key found)
- [x] Playwright scan of ROUTES with `?lang=fr` (tmp/fr-scan.mjs); tests, tsc, check.mjs green
- [ ] Remaining English (see handoffs/OPEN.md): roadmap item data, spec texts, Urls tree, Magic, Audio, Comparisons, demo pages

## Decisions
- Demo components use the non-hook helpers (`chartsMsg`, `threeMsg`, `shellMsg`, `dataMsg`, `msg`) because they are arrow functions; their text follows the locale on re-render, not instantly.
- Brand name "APDS" in shell demo title goes through the catalog (en and fr identical).
- Document title fallback is `Assembly Point : système de design` in fr.

## Files touched
- apps/site/src: i18n.ts, pages.tsx, Roadmap.tsx, Status.tsx, Urls.tsx, NotFound.tsx, Layout.tsx, ComponentGallery.tsx
- packages: charts (catalog.ts new, 6 components, 1 demo, package.json), three (catalog.ts new, Viewport3D, demo, package.json), data, commands, feedback, shell, adaptive (catalogs and demos)
- package-lock.json (workspace deps for charts and three), scripts/check-i18n.baseline.json, CHANGELOG.md

## Changelog line
- French now covers the Elements, Components, Roadmap, URL structure, Status and Not found pages, the popups list, the page titles, and every hard-coded label in the charts, 3D, feedback, shell, commands and data packages.
  fr: Le français couvre maintenant les pages Éléments, Composants, Feuille de route, Structure des URL, État et Page introuvable, la liste des bonnes pratiques des fenêtres, les titres de page, et chaque texte fixe des paquets graphiques, 3D, rétroaction, coque, commandes et données.

## Retro
Duration: about 2 h; Verified how: vitest (i18n, site, charts, three, feedback, shell, commands, data, adaptive, audio, tokens, ui), tsc, check.mjs, Playwright scan of ROUTES with ?lang=fr on a fresh build, screenshot tmp/fr-components.png; Wasted time on: a shell heredoc with an unset variable hung, wrangler dev crashed when backgrounded from a subshell; Faster next time: run wrangler with `< /dev/null` in the background tool; Perfect? no; Follow-up: see OPEN.md (French content not yet covered), native speaker review of new French.
