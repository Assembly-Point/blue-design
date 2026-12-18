# og previews and cleanup

Asked: per-route link previews (og/title/url/image per page, manifest, theme-color); remove cancelled Philosophy, Systems page, Vetos references.

- [x] per-route copy for every route, manifest, unique titles, route-meta test
- [x] check-preview passes 28/28 on /design/, roadmap, about/brand, blog/welcome, demo, builder (static dist server; wrangler dev crashed on this Windows host)
- [x] Philosophy/Systems refs removed (docs, i18n, doc topic, routes, 404 page, README, AGENTS, CLAUDE quote rule)
- [x] worker/migrations/0200_drop_vetos.sql
- [x] smoke and toast-stacking specs scoped
- [ ] Ctrl+K smoke assertion (Status button) not verified: browser pane timed out, Playwright not runnable here

Files touched: packages/meta/src/share-pages.ts, packages/meta/src/route-meta.test.ts, packages/meta/scripts/check-preview.mjs, packages/meta/scripts/generate.mjs, scripts/share-pages.mjs, scripts/routes.mjs, apps/site/src/{i18n,docTopics,data}.ts, e2e/smoke.spec.ts, e2e/toast-stacking.spec.ts, site/404.html, README.md, README.en.md, AGENTS.md, CLAUDE.md, worker/migrations/0200_drop_vetos.sql

Retro: wrangler dev and workerd crash on this host; static serve used for checks. site/index.html is a legacy stub still required by scripts/check.mjs; left as is.
