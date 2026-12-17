import { describe, expect, it } from 'vitest';
import { ROUTES } from './routes.mjs';
import { ORIGIN, seoFiles } from './seo-files.mjs';

describe('seoFiles', () => {
  const files = seoFiles({ '/design': ['wiki', 'about/credits'], '/design/builder': [] });

  it('writes a sitemap and a robots file into each app base', () => {
    expect(files.map((f) => f.path)).toEqual([
      'dist/design/sitemap.xml',
      'dist/design/robots.txt',
      'dist/design/builder/sitemap.xml',
      'dist/design/builder/robots.txt',
    ]);
  });

  it('lists the root and every page of the app in its sitemap', () => {
    const xml = files[0].content;
    expect(xml).toContain(`<loc>${ORIGIN}/design</loc>`);
    expect(xml).toContain(`<loc>${ORIGIN}/design/wiki</loc>`);
    expect(xml).toContain(`<loc>${ORIGIN}/design/about/credits</loc>`);
    expect(xml.match(/<loc>/g)?.length).toBe(3);
  });

  it('keeps private surfaces out of robots and points to the sitemap', () => {
    const txt = files[1].content;
    expect(txt).toContain('Disallow: /design/api/');
    expect(txt).toContain('Disallow: /design/settings/');
    expect(txt).toContain(`Sitemap: ${ORIGIN}/design/sitemap.xml`);
  });

  it('covers every app in the real route list, including the demo', () => {
    const paths = seoFiles(ROUTES).map((f) => f.path);
    expect(paths).toContain('dist/design/demo/sitemap.xml');
    expect(paths).toContain('dist/design/builder/robots.txt');
  });
});
