# Component-first site: Blue Design, not Bleuet

## Asked

"i find the bleuet app design thing fun but mostly distraction, prefer a more component oriented view, letting each component explain itself. only keep the data like the mock data be about blueberries, but make all titles etc. be about describing the design workflow and styles"

## Plan

- [x] Brand back to Blue Design (menu, brand mark, index.html, 404, About, onboarding)
- [x] Menu: Design system / Screens / Reference, labels name the component or pattern
- [x] Home: design workflow (styles, elements, components, screens) with live components
- [x] Link-preview copy (packages/meta) without the product name
- [x] Screen titles and leads (demo catalogs, farm dashboard, gallery, wiki, project, blog, READMEs)
- [x] Tests, biome, typecheck, browser look (fr, dark, 1280 and 360)
- [x] PR, merge, Live

## Decisions

- Not a revert of PR 162: later PRs build on it. Re-framed on top: only the copy and the menu change.
- Sample data stays blueberry (rows, recipes, mail, KPIs). Titles and leads name the component or pattern.
- Route slugs under /app/* and storage keys are unchanged (links and saved data keep working).
- PR 128 (folded side panel) is superseded by this menu; left for Alex to close.

## Files touched

- apps/site: nav, navItems.i18n, Landing, catalog.landing, BrandMark, Layout, SiteMenu, i18n, demoPages, index.html
- copy passes: packages/meta, apps/site demo/farm/gallery/catalog files, READMEs

## Changelog line

The site is Blue Design again, organised around components; the farm stays only as sample data.
  fr: Le site redevient Blue Design et s’organise autour des composants; la bleuetière ne reste que comme données d’exemple.

## Retro

Duration: ; Verified how: ; Wasted time on: ; Faster next time: ; Perfect? no; Follow-up: native speaker read of new French; rename /app/* slugs
