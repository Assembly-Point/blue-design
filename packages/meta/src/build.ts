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
    m('name', 'theme-color', d.themeColor),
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
  const { svg, png32, png192, appleTouch } = d.icons;
  if (svg) tags.push({ tag: 'link', attrs: { rel: 'icon', href: svg, type: 'image/svg+xml' } });
  if (png32)
    tags.push({
      tag: 'link',
      attrs: { rel: 'icon', href: png32, type: 'image/png', sizes: '32x32' },
    });
  if (png192)
    tags.push({
      tag: 'link',
      attrs: { rel: 'icon', href: png192, type: 'image/png', sizes: '192x192' },
    });
  if (appleTouch)
    tags.push({
      tag: 'link',
      attrs: { rel: 'apple-touch-icon', href: appleTouch, sizes: '180x180' },
    });
  if (d.manifest) tags.push({ tag: 'link', attrs: { rel: 'manifest', href: d.manifest } });
  if (d.noindex) tags.push(m('name', 'robots', 'noindex, nofollow'));
  return tags;
}
