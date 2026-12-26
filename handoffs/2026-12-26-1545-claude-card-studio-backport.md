# Card Studio backport

## Asked

Bring Card Studio's editor UI into Blue Design, with docs, demo and a migration plan. Do not migrate Card Studio.

## Plan

- [x] ToolRail, ToolOptionsBar, ScrubField, StatusBar, DragReadout, createPanelRouter (ui)
- [x] ViewCube, createViewCube (three)
- [x] Tree: F2 renames, `onCommand` for Delete and Ctrl+D
- [x] Folding skin values aligned with Card Studio
- [x] Gallery docs and demo, `docs/migrations/card-studio.md`

## Decisions

- Logic that Card Studio can use without React is in framework-free modules.
- The app header (icon larger than the logotype) belongs to the Laser redesign session.
- `ui` size budget raised from 121500 to 142600 bytes (measured +15%, the file's rule).

## Files touched

packages/{ui/src/editor,ui/src/index.ts,ui/src/catalog.ts,three/src,data/src/Tree.tsx,tokens/src/skins.css}, apps/site/src/gallery, docs/migrations, scripts/package-size-budget.json

## Changelog line

See CHANGELOG.md, 2026-12-26.

## Retro

- Verified how: typecheck, ui/data/tokens/three/gallery tests, check.mjs, check-hex, package size; demo looked at in the browser (desktop, phone, dark, light).
- Wasted time on: writing `ap-*` classes, but the site loads `ui/theme.css` names (`line`, `panel`, `mute`). check-theme-classes accepted them.
- Perfect? no. Follow-up: the gaps listed in docs/migrations/card-studio.md.

## Insights

- In apps that load `@blue-design/ui/theme.css`, use `line`, `panel`, `fg`, `mute`, `acc`; `ap-*` colour classes only exist with `tokens/tailwind.css`.
