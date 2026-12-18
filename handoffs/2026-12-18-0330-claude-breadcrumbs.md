# Breadcrumbs component, used everywhere

## Asked

"Create new component called breadcrumbs and use it everywhere in the app. like we do with Storage" (Storage = the Storage app's RouteCrumbs).

## Plan

- [x] Read Storage's RouteCrumbs and Breadcrumb (icons per crumb, one line, middle crumbs fold to icons on phones)
- [x] Breadcrumbs in packages/ui, with findTrail and crumbRole in a tested model
- [x] Site: trail above every page from navTree (apps/site/src/crumbs.tsx, Layout)
- [x] Tree hierarchy and builder inspector use it
- [x] Removed the topic page's hand-made "Wiki" back link
- [x] Checked in a browser: desktop and phone, light and dark

## Decisions

- Like Storage, a page that shows its own title gets the trail without itself; a page not in the tree (blog post, settings/experimental) gets its nearest parent, included.
- Separator is a chevron, as in Storage. Crumbs are links, or buttons when they carry onSelect (tree, inspector).
- The blog's bottom "back to the blog" link stays: it is an end-of-article action, not a trail.

## Files touched

packages/ui (Breadcrumbs, breadcrumbs-model, catalog, index), apps/site (crumbs, Layout, DocTopicPage, catalog.pages), packages/data/src/Tree.tsx, apps/builder (Inspector, model, test), CHANGELOG.md

## Changelog line

New Breadcrumbs component shown above every page, in the tree and in the builder inspector.
  fr: Nouveau composant Fil d’Ariane au-dessus de chaque page, dans l’arborescence et dans l’inspecteur du concepteur.

## Retro

Duration: ~1 h; Verified how: npm run check (218 files green), screenshots desktop/phone/dark, builder inspector shows Page | Box | Text; Wasted time on: Storage was not cloned at first; Faster next time: ask Storage's path up front; Perfect? yes; Follow-up: Storage has both Breadcrumb and RouteCrumbs (study 03 flags duplication), the new component could replace both there.
