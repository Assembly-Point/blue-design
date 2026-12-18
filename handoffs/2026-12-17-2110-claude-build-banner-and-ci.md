# App shell: new version banner and live CI display

Asked: finish partials "App shell: New version available banner" and "App shell: CI live display (build coming, ETA, refresh)" (roadmap #10/25).

## Plan

- [x] Pure logic: ciFromBuild, buildCiFetcher, fetchBuildSha, isNewBuild (packages/shell/src/build-live.ts) with tests
- [x] NewBuildBanner polls version.json, shows UpdateStrip when the sha moves (never reloads by itself)
- [x] LiveBuild: BuildBanner and BuildCi wrap LangContext so the shell strings follow the app language
- [x] Mount in site (header, footer, banner), demo (header, banner), builder (toolbar, banner)
- [ ] Mount in vetos: apps/vetos is being moved by another session (staged deletions), not touched
- [x] CHANGELOG line (en + fr)

## Decisions

- Banner compares the deployed sha with the sha seen on first load (no version field in version.json).
- CI data comes from GET /design/api/build (worker getBuild); the average run time is the ETA basis.

## Files touched

- packages/shell/src/build-live.ts, build-live.test.ts, NewBuildBanner.tsx, LiveBuild.tsx, index.ts
- apps/site/src/Layout.tsx, apps/demo/src/Layout.tsx, apps/builder/src/App.tsx, apps/builder/src/Toolbar.tsx
- apps/demo/package.json, apps/builder/package.json (dependency @blue-design/shell; lockfile needs npm install)
- CHANGELOG.md

## Retro

- Verified: vitest on build-live.test.ts.
- Not verified: browser render, mobile width, light/dark; lockfile not updated.
- Follow-up: run `npm install` to refresh package-lock.json; mount BuildCi and BuildBanner in apps/vetos once that folder settles.
