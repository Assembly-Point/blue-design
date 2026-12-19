/**
 * build.ts: turns a page's metadata into the full list of head tags for a link preview.
 *
 * Where it lives: packages/meta, the core of the link-preview system. Every app and shareable page
 * passes its title, description and image here, and gets back the og: and twitter: tags a social
 * network reads.
 *
 * What it gives you: formatTitle(app, page) writes the house title "App name · Page" (or just the app
 * name on the landing page). buildMeta(input) validates the input with metaSchema (schema.ts) and returns
 * the tags: title, description, url, site_name, locale, the og:image with its size and alt text, and
 * twitter:card set to summary_large_image.
 *
 * Worth knowing: buildMeta validates first, so a bad locale or a missing image fails loudly in the build
 * instead of shipping an empty preview. Every app must provide the same fields, which is the Blue Design rule.
 */
import { type HeadTag, type MetaData, type MetaInput, metaSchema } from './schema.js';

/** House title format: "App name · Page"; the landing page is the app name alone. */
export function formatTitle(app: string, page?: string): string {
  return page ? `${app} · ${page}` : app;
}

const m = (key: 'property' | 'name', name: string, content: string | number): HeadTag => ({
  tag: 'meta',
  attrs: { [key]: name, content: String(content) },
});

/** Validates the input and returns the complete, ordered list of head tags. */
export function buildMeta(input: MetaInput): HeadTag[] {
  const d: MetaData = metaSchema.parse(input);
  const title = formatTitle(d.app, d.page);
  const tags: HeadTag[] = [
    { tag: 'title', text: title },
    m('name', 'description', d.description),
    { tag: 'link', attrs: { rel: 'canonical', href: d.url } },
    ...themeColorTags(d),
    m('name', 'color-scheme', d.colorScheme),
    // Home-screen app: the name under the icon and the status bar look on iOS, and the
    // standalone hint Chrome reads. application-name is the same name for Windows and Chrome.
    m('name', 'application-name', d.webApp.title ?? d.app),
    m('name', 'mobile-web-app-capable', 'yes'),
    m('name', 'apple-mobile-web-app-capable', 'yes'),
    m('name', 'apple-mobile-web-app-title', d.webApp.title ?? d.app),
    m('name', 'apple-mobile-web-app-status-bar-style', d.webApp.statusBar),
    m('property', 'og:type', d.type),
    m('property', 'og:site_name', d.app),
    m('property', 'og:locale', d.locale),
    ...d.alternateLocales.map((l) => m('property', 'og:locale:alternate', l)),
    m('property', 'og:title', title),
    m('property', 'og:description', d.description),
    m('property', 'og:url', d.url),
    m('property', 'og:image', d.image.url),
    m('property', 'og:image:secure_url', d.image.url),
    m('property', 'og:image:type', d.image.type),
    m('property', 'og:image:width', d.image.width),
    m('property', 'og:image:height', d.image.height),
    m('property', 'og:image:alt', d.image.alt),
    m('name', 'twitter:card', 'summary_large_image'),
    m('name', 'twitter:title', title),
    m('name', 'twitter:description', d.description),
    m('name', 'twitter:image', d.image.url),
    m('name', 'twitter:image:alt', d.image.alt),
  ];
  const { svg, ico, png16, png32, png192, appleTouch, maskIcon, maskColor, msTile, msTileColor } =
    d.icons;
  const icon = (href: string, extra: Record<string, string> = {}): HeadTag => ({
    tag: 'link',
    attrs: { rel: 'icon', href, ...extra },
  });
  // Order matters to browsers: the .ico first as the fallback, then the sized PNGs, then the SVG.
  if (ico) tags.push(icon(ico, { sizes: '48x48' }));
  if (png16) tags.push(icon(png16, { type: 'image/png', sizes: '16x16' }));
  if (png32) tags.push(icon(png32, { type: 'image/png', sizes: '32x32' }));
  if (svg) tags.push(icon(svg, { type: 'image/svg+xml', sizes: 'any' }));
  if (png192) tags.push(icon(png192, { type: 'image/png', sizes: '192x192' }));
  if (appleTouch)
    tags.push({
      tag: 'link',
      attrs: { rel: 'apple-touch-icon', href: appleTouch, sizes: '180x180' },
    });
  if (maskIcon)
    tags.push({
      tag: 'link',
      attrs: { rel: 'mask-icon', href: maskIcon, color: maskColor ?? d.themeColor },
    });
  if (msTile) {
    tags.push(m('name', 'msapplication-TileImage', msTile));
    tags.push(m('name', 'msapplication-TileColor', msTileColor ?? d.themeColor));
  }
  if (d.manifest) tags.push({ tag: 'link', attrs: { rel: 'manifest', href: d.manifest } });
  if (d.noindex) tags.push(m('name', 'robots', 'noindex, nofollow'));
  if (d.structuredData) tags.push(structuredDataTag(d));
  return tags;
}

/**
 * One theme-color tag, or two with media queries when a light colour is given. Browsers pick the
 * first tag whose media matches, so the dark one is written first only for dark mode.
 */
function themeColorTags(d: MetaData): HeadTag[] {
  if (!d.themeColorLight) return [m('name', 'theme-color', d.themeColor)];
  return [
    {
      tag: 'meta',
      attrs: { name: 'theme-color', content: d.themeColor, media: '(prefers-color-scheme: dark)' },
    },
    {
      tag: 'meta',
      attrs: {
        name: 'theme-color',
        content: d.themeColorLight,
        media: '(prefers-color-scheme: light)',
      },
    },
  ];
}

/**
 * The schema.org WebApplication block. JSON.stringify does not escape "<", so a description holding
 * "</script>" would close the tag early: every "<" becomes \u003c, which JSON readers decode back.
 */
function structuredDataTag(d: MetaData): HeadTag {
  const info = d.structuredData;
  if (!info) throw new Error('structuredDataTag needs structuredData');
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: d.app,
    url: d.url,
    description: d.description,
    image: d.image.url,
    applicationCategory: info.category,
    operatingSystem: 'Any',
    inLanguage: info.languages,
  };
  if (info.alternateName) data.alternateName = info.alternateName;
  if (info.free) data.offers = { '@type': 'Offer', price: '0', priceCurrency: 'CAD' };
  return {
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    text: JSON.stringify(data).replace(/</g, (character) =>
      character === '<' ? '\\u003c' : character,
    ),
  };
}
