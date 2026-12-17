/**
 * builderNav.ts: where the drag-and-drop builder lives and what the wiki calls it.
 *
 * Where it lives: apps/site/src. Read by nav.tsx (side panel) and Layout.tsx (label) and the command palette.
 * Problem: the builder is a separate Vite app at /design/builder, so it is not a router page. It still has
 * to appear in the wiki menus, in both languages, without touching the big site catalog.
 * Gotcha: link to it with a plain anchor (full page load), never the router: the router would 404.
 */
import { createI18n, defineMessages, registerCatalog } from '@apds/i18n';

export const BUILDER_HREF = '/design/builder/';

export const builderNavMessages = registerCatalog(
  'site-builder-nav',
  defineMessages(
    { label: 'Éditeur visuel', hint: 'Glisser-déposer des composants pour bâtir une page' },
    { label: 'Visual builder', hint: 'Drag and drop components to build a page' },
  ),
);

export const { useT: useBuilderNavT } = createI18n(builderNavMessages);
