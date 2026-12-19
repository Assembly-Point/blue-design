/**
 * routes.test.mjs: every page the router serves is in routes.mjs, and so in the sitemap.
 * Why: the static build writes one index.html per entry in ROUTES, and the sitemap lists the same entries.
 * A page missing from either one is invisible to crawlers, or served as a 404 on a hard reload.
 * It reads the static page paths from router.tsx and the blog slugs from SITE_POSTS.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE_POSTS } from '../apps/site/src/blog-posts.ts';
import { ROUTES } from './routes.mjs';
import { ORIGIN, seoFiles } from './seo-files.mjs';

const routerPages = [
  ...readFileSync('apps/site/src/router.tsx', 'utf8').matchAll(/page\(\s*'([^']+)'/g),
]
  .map((m) => m[1])
  .filter((p) => p !== '/' && !p.includes('$'))
  .map((p) => p.replace(/^\//, ''));

const pages = ROUTES['/design'];
const sitemap = seoFiles(ROUTES).find((f) => f.path === 'dist/design/sitemap.xml').content;

describe('router pages', () => {
  it('finds the static pages in router.tsx', () => {
    expect(routerPages).toContain('wiki');
    expect(routerPages.length).toBeGreaterThan(10);
  });

  it('lists every router page in routes.mjs', () => {
    const missing = routerPages.filter((p) => !pages.includes(p));
    expect(missing).toEqual([]);
  });

  it('lists every router page in the /design sitemap', () => {
    for (const p of routerPages) {
      expect(sitemap).toContain(`<loc>${ORIGIN}/design/${p}</loc>`);
    }
  });

  it('lists one route per blog post', () => {
    for (const post of SITE_POSTS) {
      expect(pages).toContain(`blog/${post.slug}`);
    }
  });
});
