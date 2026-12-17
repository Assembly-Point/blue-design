/**
 * seo.ts: builds the two plain-text files search engines read first, sitemap.xml and robots.txt.
 *
 * Where it lives: packages/meta. The site builds /sitemap.xml and /robots.txt from these helpers, given the
 * list of public paths, so the files stay right as pages are added.
 *
 * What it gives you: buildSitemap(origin, base, paths) writes the XML list of page addresses, and
 * buildRobots(...) writes the robots file that points crawlers to the sitemap. escapeXml protects the text
 * inside the XML, so a path with an ampersand or a quote stays valid.
 *
 * Worth knowing: list only public pages. Private areas such as settings and admin should be left out of the
 * paths and disallowed in robots, or search engines may index them.
 */
/** Escapes the five XML special characters for use in sitemap text nodes. */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Builds sitemap.xml for one app. `origin` is the site origin (https://alderoberge.com),
 * `base` the app's mount path (/design), and `paths` the public routes relative to the base.
 */
export function buildSitemap(origin: string, base: string, paths: readonly string[]): string {
  const root = origin.replace(/\/+$/, '') + base.replace(/\/+$/, '');
  const urls = [
    ...new Set(paths.map((p) => (p === '/' ? '' : p.startsWith('/') ? p : `/${p}`))),
  ].map((p) => `  <url><loc>${escapeXml(root + p)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Builds robots.txt for one app. Private surfaces (settings, api, the builder's
 * scratch space) stay out of the index; everything else may be crawled.
 */
export function buildRobots(
  origin: string,
  base: string,
  disallow: readonly string[] = ['/api/', '/settings/'],
): string {
  const root = origin.replace(/\/+$/, '') + base.replace(/\/+$/, '');
  const rules = disallow.map((p) => `Disallow: ${base.replace(/\/+$/, '')}${p}`);
  return [
    'User-agent: *',
    rules.length ? rules.join('\n') : 'Allow: /',
    '',
    `Sitemap: ${root}/sitemap.xml`,
    '',
  ].join('\n');
}
