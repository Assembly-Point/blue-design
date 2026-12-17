/**
 * seo-files.mjs: builds the sitemap.xml and robots.txt text for every app mount
 * It turns the page list in routes.mjs into the two crawler files, one pair per app base such as /design or /design/demo.
 * The XML and robots builders live in packages/meta/src/seo.ts, so the rules exist in one place.
 * build.mjs writes the returned files into dist, and the tests check the output for each app.
 */

import { buildRobots, buildSitemap } from '../packages/meta/src/seo.ts';

export const ORIGIN = 'https://alderoberge.com';

/** Returns [{ path, content }] for each app base in ROUTES, paths relative to the dist folder. */
export function seoFiles(routes, origin = ORIGIN) {
  return Object.entries(routes).flatMap(([base, pages]) => [
    { path: `dist${base}/sitemap.xml`, content: buildSitemap(origin, base, ['/', ...pages]) },
    { path: `dist${base}/robots.txt`, content: buildRobots(origin, base) },
  ]);
}
