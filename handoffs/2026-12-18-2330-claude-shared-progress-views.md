# Shared progress views (public links)

## Asked

Allow sharing public links to custom made dashboards: create a new public view, pick which tasks and projects, and it shows as a nice mobile friendly todo list with progress bars. Look like Apple Notes, but the checkboxes show progression as a circle. All sub tasks. A progress bar of the whole thing at the top middle, with time estimates.

## Plan

- [x] Model: roll-up of progress and time estimates over nested tasks, pruning to a selection (packages/data/src/share-model.ts + tests)
- [x] Components: ProgressRing (circle checkbox) and ShareList (Notes-style list with the overall bar)
- [x] Worker: /design/api/shares (create, read, update, delete with an edit key), D1 migration + tests
- [x] Builder page /design/app/share: projects, tasks, sub tasks, estimates; public views with a pick tree; publish, copy link, auto update
- [x] Public page /design/share?v=<id>: chromeless, phone first, link preview title from the worker
- [x] Routes, nav, share copy, changelog
- [x] Check: tests, typecheck, biome, screenshots at 390 and 1280, light and dark

## Decisions

- Tasks live in the browser (localStorage) on the builder page: this repo has no task store. Each public view is a snapshot republished automatically (debounced) after each edit, so the link stays current.
- No sign-in needed: creating a view returns an edit key kept in the browser; only its SHA-256 is stored.
- Progress is weighted by time estimate; without estimates every task counts the same.
- Public page is a query URL (?v=) so the static build serves it; the worker rewrites the preview title and description.
- Pure roll-up lives in @blue-design/core/share so the worker (previews) and the UI share one copy.
- Deploy does not apply D1 migrations, so the shares route creates its table on first use (same SQL as 0130_shares.sql).
- Notes colours are --ap-note-* tokens (yellow on paper), the same in every skin.

## Files touched

- packages/core/src/share.ts, share.test.ts, packages/core/package.json, packages/tokens/src/tokens.css
- packages/data/src/ProgressRing.tsx, ShareList.tsx, catalog.ts, index.ts
- worker/src/routes/shares.ts, shares.test.ts, worker/migrations/0130_shares.sql, worker/src/app.ts, worker/src/index.ts, worker/src/lib/system/testing.ts, wrangler.jsonc, worker/tsconfig.json
- apps/site/src/share/*, router.tsx, Layout.tsx, demoPages.ts, demo/routes.tsx, navItems.i18n.ts, scripts/routes.mjs, packages/meta/src/share-copy.ts

## Changelog line

Share a public link to your progress: pick projects and tasks, and the link shows a Notes-style list with progress circles, sub tasks and an overall bar with time left.
  fr: Partagez un lien public de votre avancement : choisissez des projets et des tâches, et le lien affiche une liste façon Notes avec des cercles de progression, les sous-tâches et une barre globale avec le temps restant.

## Retro

Duration: about 1 h 15. Verified how: npm run check green (1784 tests); wrangler dev with local D1: published a link from the popup, ticked a task and saw the link auto-update, link preview title rewritten; screenshots of the public page at 390 and 1280 in light and dark, builder at 390 and 1280, removed-link state. Wasted time on: the build wiping dist under a running wrangler dev; a regex Playwright selector. Faster next time: restart wrangler dev after each build. Perfect? no. Follow-up: see OPEN.md (right-click menu on task rows, reorder rows, native French read).
