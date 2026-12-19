/**
 * share-pages.ts: the link-preview metadata of every public page, worked out from its route.
 *
 * Where it lives: packages/meta. scripts/share-pages.mjs runs it at build time so each static page gets its own
 * og: and twitter: tags, its own 1200 x 630 card and its own web manifest link, and ShareCardDemo shows the same tags on the demo page.
 *
 * What it gives you: pageMeta(base, route, lang) returns the MetaInput for one page (title, description, url,
 * image, locale, manifest). Every route in scripts/routes.mjs has hand-written copy in PAGE_COPY (share-copy.ts), in both languages;
 * a route missing from the list falls back to a title built from its name, so every route still has complete tags.
 * shareSlug(route) names the card file, and webManifest(base) writes the manifest for an app base.
 *
 * Worth knowing: the site's locale is fr_CA (the French is written first) with en_CA as the alternate. Titles are
 * unique per route, so no two pages share a card; a test in route-meta.test.ts checks that.
 */
import { ICON_COLORS, ICON_URLS, MS_TILE_COLOR } from './icons.js';
import type { MetaInput } from './schema.js';
import { PAGE_COPY, type PageCopy, type ShareLang, SITE_DESCRIPTION } from './share-copy.js';

export const SITE_ORIGIN = 'https://alderoberge.com';
export const SHARE_APP = 'Blue Design';

export type { ShareLang };

const LOCALE: Record<ShareLang, string> = { fr: 'fr_CA', en: 'en_CA' };
const THEME_COLOR = '#0e1226';
/** Browser bar in light mode: the light --ap-bg of packages/tokens/src/tokens.css. */
const THEME_COLOR_LIGHT = '#f6f7f9';

/** The share card colours of Blue Design: a deep blueberry night, so a pasted link looks like the product and not like a generic card. */
export const BERRY_CARD_COLORS = {
  bg: '#0e1226',
  panel: '#171c3a',
  fg: '#eef0fb',
  mute: '#9aa1c7',
  acc: '#7d8cff',
  accFg: '#0e1226',
};

/** Route without slashes at either end: '' for the app root, 'wiki/elements' for a nested page. */
export function routeKey(route: string): string {
  return route.replace(/^\/+|\/+$/g, '');
}

/** Route name in Title Case, used for a route with no hand-written copy. */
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

/** The PAGE_COPY key of a page: its route, or for an app's root page the app's name (the builder's root is 'builder'). */
export function copyKey(base: string, route: string): string {
  return routeKey(route) || routeKey(base.replace(/^\/?design\b/, ''));
}

/** Everything one page needs for its link preview, ready for buildMeta. */
export function pageMeta(base: string, route: string, lang: ShareLang = 'fr'): MetaInput {
  const copy = copyFor(copyKey(base, route));
  const other: ShareLang = lang === 'fr' ? 'en' : 'fr';
  const title = copy.title[lang];
  const root = `${SITE_ORIGIN}${base.replace(/\/+$/, '')}`;
  return {
    app: SHARE_APP,
    page: title,
    description: copy.description[lang],
    url: pageUrl(base, route),
    image: {
      url: `${root}/og/${shareSlug(route)}.png`,
      alt: `${title}, ${SHARE_APP}`,
    },
    locale: LOCALE[lang],
    alternateLocales: [LOCALE[other]],
    themeColor: THEME_COLOR,
    themeColorLight: THEME_COLOR_LIGHT,
    structuredData: { category: 'DesignApplication' },
    icons: {
      svg: ICON_URLS.svg,
      ico: ICON_URLS.ico,
      png16: ICON_URLS.png16,
      png32: ICON_URLS.png32,
      png192: ICON_URLS.png192,
      appleTouch: ICON_URLS.appleTouch,
      maskIcon: ICON_URLS.maskIcon,
      maskColor: ICON_COLORS.disc,
      msTile: ICON_URLS.msTile,
      msTileColor: MS_TILE_COLOR,
    },
    manifest: `${root}/manifest.webmanifest`,
  };
}

/** The web manifest of an app base: name, icon and standalone display, so the app can be installed. */
export function webManifest(base: string): string {
  const root = base.replace(/\/+$/, '');
  return `${JSON.stringify(
    {
      // id pins the installed app's identity, so a later start_url change does not install a second copy.
      id: `${root}/`,
      name: 'Blue Design',
      short_name: SHARE_APP,
      description: SITE_DESCRIPTION.fr,
      lang: 'fr-CA',
      dir: 'ltr',
      categories: ['design', 'developer', 'productivity'],
      start_url: `${root}/`,
      scope: `${root}/`,
      // Browsers walk display_override in order and fall back to display.
      display_override: ['standalone', 'minimal-ui'],
      display: 'standalone',
      background_color: THEME_COLOR,
      theme_color: THEME_COLOR,
      icons: [
        { src: ICON_URLS.svg, sizes: 'any', type: 'image/svg+xml' },
        { src: ICON_URLS.png192, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: ICON_URLS.png512, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: ICON_URLS.maskable512, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  )}\n`;
}

/** Title of a page in the given language, shown in the share card. */
export function pageCardText(
  route: string,
  lang: ShareLang = 'fr',
  base = '/design',
): { title: string; subtitle: string } {
  const copy = copyFor(copyKey(base, route));
  return {
    title: copy.title[lang],
    subtitle: copy.card?.[lang] ?? copy.description[lang],
  };
}
