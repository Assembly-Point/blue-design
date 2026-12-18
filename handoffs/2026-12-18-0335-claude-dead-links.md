# Fix dead links

## Asked

"fix all dead links in app" (https://alderoberge.com/design/section/design).

## Plan

- [x] Crawl the site from the section pages, landing, urls and roadmap (69 to 71 pages) and list links that hit the not-found page, leave /design, or are an empty "#"
- [x] /design/section/audio: add `audio` to SECTION_IDS and routes.mjs
- [x] /design/design/builder: section cards use a plain anchor for /design/... addresses (separate app)
- [x] /design/changelog: new page from CHANGELOG.md (parser + test), route, fr/en strings, static page in routes.mjs
- [x] Landing "Details" links: router Link so the /design base is added (was /components on the live site)
- [x] Footer commit link pointed at AldeRoberge/apds, now Assembly-Point/apds (site and builder)
- [x] Button "Link" demo had href "#": now /design/components
- [x] scripts/check-links.mjs to re-run the crawl

## Decisions

- /blog/rss.xml only looked dead on the dev server: the build writes it (checked in dist). Not changed.
- External links are not crawled (only the one GitHub commit link was seen).
- Not checked: pages reachable only by typing a URL or only after an action (menus, dialogs).

## Files touched

- apps/site/src: router.tsx, SectionPage.tsx, Landing.tsx, Layout.tsx, Changelog.tsx, changelogParse.ts(+test), i18n.ts; apps/builder/src/App.tsx
- packages/specs/src/builtin.ts, scripts/routes.mjs, scripts/check-links.mjs, CHANGELOG.md

## Changelog line

Dead links are fixed: the Audio and Visual builder cards on the section pages, the "Details" links on the home page, the version chip (now opens a new Changelog page), and the commit link in the footer.
  fr: Les liens morts sont corrigés : les cartes Audio et Éditeur visuel des pages de section, les liens « Détails » de la page d’accueil, la pastille de version (elle ouvre maintenant une page Journal des changements) et le lien de commit du pied de page.

## Retro

Duration: ; Verified how: tsc, vitest apps/site and scripts, node scripts/check.mjs, biome, full build (rss.xml, changelog and section/audio pages exist), crawl before and after (5 dead, then 0); Wasted time on: my first not-found regex missed the real wording; Faster next time: use scripts/check-links.mjs; Perfect? no; Follow-up: French "Journal des changements" and the changelog line wording to be checked by a native speaker; run `CHECK_LINKS_BASE=<preview> node scripts/check-links.mjs` against the built site for sitemap and rss.
