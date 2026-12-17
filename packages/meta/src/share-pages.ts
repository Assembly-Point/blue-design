/**
 * share-pages.ts: the link-preview metadata of every public page, worked out from its route.
 *
 * Where it lives: packages/meta. scripts/share-pages.mjs runs it at build time so each static page gets its own
 * og: and twitter: tags and its own 1200 x 630 card, and ShareCardDemo shows the same tags on the demo page.
 *
 * What it gives you: pageMeta(base, route, lang) returns the MetaInput for one page (title, description, url,
 * image, locale). Pages without a hand-written entry in PAGE_COPY get the site description and a title built
 * from the route name, so every route always has complete tags. shareSlug(route) names the card file.
 *
 * Worth knowing: the site's locale is fr_CA (the French is written first) with en_CA as the alternate. Copy is
 * bilingual, so every route has both languages even when only the title is hand written.
 */
import type { MetaInput } from './schema.js';

export const SITE_ORIGIN = 'https://alderoberge.com';
export const SHARE_APP = 'APDS';

export type ShareLang = 'fr' | 'en';
type Text = Record<ShareLang, string>;

const LOCALE: Record<ShareLang, string> = { fr: 'fr_CA', en: 'en_CA' };

/** The Québec French uses a non-breaking space before the colon. */
const SITE_DESCRIPTION: Text = {
  fr: 'Assembly Point Design System : composants, systèmes et outils pour toutes les applications.',
  en: 'Assembly Point Design System: components, systems and tools for every app.',
};

interface PageCopy {
  title: Text;
  description: Text;
}

/** Hand-written copy for the main pages. Other routes fall back to fallbackCopy. */
const PAGE_COPY: Record<string, PageCopy> = {
  '': {
    title: { fr: 'Assembly Point : système de design', en: 'Assembly Point Design System' },
    description: SITE_DESCRIPTION,
  },
  tests: {
    title: { fr: 'Tests', en: 'Tests' },
    description: {
      fr: 'Résultats des tests et vérifications de l’APDS.',
      en: 'Test results and checks for APDS.',
    },
  },
  'about/brand': {
    title: { fr: 'Marque', en: 'Brand' },
    description: {
      fr: 'Logo, couleurs et identité de l’Assembly Point Design System.',
      en: 'Logo, colours and identity of the Assembly Point Design System.',
    },
  },
  'about/credits': {
    title: { fr: 'Crédits', en: 'Credits' },
    description: {
      fr: 'Les auteurs et les bibliothèques qui font vivre l’APDS.',
      en: 'The authors and libraries behind APDS.',
    },
  },
  'about/licenses': {
    title: { fr: 'Licences', en: 'Licences' },
    description: {
      fr: 'Licences des bibliothèques utilisées par l’APDS.',
      en: 'Licences of the libraries used by APDS.',
    },
  },
  wiki: {
    title: { fr: 'Wiki', en: 'Wiki' },
    description: {
      fr: 'Philosophie, éléments, composants et systèmes de l’Assembly Point Design System.',
      en: 'Philosophy, elements, components and systems of the Assembly Point Design System.',
    },
  },
  demo: {
    title: { fr: 'Démo', en: 'Demo' },
    description: {
      fr: 'Chaque composant et chaque système de l’APDS, dans un seul banc d’essai en direct.',
      en: 'Every component and system of APDS in one live test bed.',
    },
  },
  roadmap: {
    title: { fr: 'Feuille de route', en: 'Roadmap' },
    description: {
      fr: 'Ce qui est fait, ce qui vient et ce qui reste à construire dans l’APDS.',
      en: 'What is done, what is next and what is still to build in APDS.',
    },
  },
  docs: {
    title: { fr: 'Documentation', en: 'Docs' },
    description: {
      fr: 'Jetons, architecture, API et guide de contribution de l’APDS.',
      en: 'Tokens, architecture, API and contribution guide for APDS.',
    },
  },
  blog: {
    title: { fr: 'Blogue', en: 'Blog' },
    description: {
      fr: 'Notes de version, tutoriels et nouvelles de l’Assembly Point Design System.',
      en: 'Release notes, how-tos and news from the Assembly Point Design System.',
    },
  },
};

/** Route name in Title Case, used for pages without hand-written copy. */
function titleFromRoute(key: string): string {
  const last = key.split('/').pop() ?? key;
  return last
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function copyFor(key: string): PageCopy {
  const known = PAGE_COPY[key];
  if (known) return known;
  const name = titleFromRoute(key);
  return { title: { fr: name, en: name }, description: SITE_DESCRIPTION };
}

/** Route without slashes at either end: '' for the app root, 'wiki/elements' for a nested page. */
export function routeKey(route: string): string {
  return route.replace(/^\/+|\/+$/g, '');
}

/** File-name slug of a page's card: 'home' for the root, 'wiki-elements' for wiki/elements. */
export function shareSlug(route: string): string {
  return routeKey(route).replace(/\//g, '-') || 'home';
}

/** Canonical URL of a page; the app root keeps its trailing slash, as the sitemap lists it without one. */
export function pageUrl(base: string, route: string): string {
  const key = routeKey(route);
  const root = `${SITE_ORIGIN}${base.replace(/\/+$/, '')}`;
  return key ? `${root}/${key}` : `${root}/`;
}

/** Everything one page needs for its link preview, ready for buildMeta. */
export function pageMeta(base: string, route: string, lang: ShareLang = 'fr'): MetaInput {
  const key = routeKey(route);
  const copy = copyFor(key);
  const other: ShareLang = lang === 'fr' ? 'en' : 'fr';
  const title = copy.title[lang];
  return {
    app: SHARE_APP,
    page: title,
    description: copy.description[lang],
    url: pageUrl(base, route),
    image: {
      url: `${SITE_ORIGIN}${base.replace(/\/+$/, '')}/og/${shareSlug(route)}.png`,
      alt: `${title}, ${SHARE_APP}`,
    },
    locale: LOCALE[lang],
    alternateLocales: [LOCALE[other]],
  };
}

/** Title of a page in the given language, shown in the share card. */
export function pageCardText(
  route: string,
  lang: ShareLang = 'fr',
): { title: string; subtitle: string } {
  const copy = copyFor(routeKey(route));
  return { title: copy.title[lang], subtitle: copy.description[lang] };
}
