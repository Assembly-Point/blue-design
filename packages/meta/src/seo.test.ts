import { describe, expect, it } from 'vitest';
import { buildRobots, buildSitemap } from './seo.js';

describe('buildSitemap', () => {
  it('lists each route once under the app base, with the root as the base itself', () => {
    const xml = buildSitemap('https://alderoberge.com/', '/design', ['/', '/wiki', 'wiki', '/a&b']);
    expect(xml).toContain('<loc>https://alderoberge.com/design</loc>');
    expect(xml).toContain('<loc>https://alderoberge.com/design/wiki</loc>');
    expect(xml).toContain('<loc>https://alderoberge.com/design/a&amp;b</loc>');
    expect(xml.match(/<loc>/g)?.length).toBe(3);
  });
});

describe('buildRobots', () => {
  it('disallows private surfaces under the base and points to the sitemap', () => {
    const txt = buildRobots('https://alderoberge.com', '/design');
    expect(txt).toContain('Disallow: /design/api/');
    expect(txt).toContain('Disallow: /design/settings/');
    expect(txt).toContain('Sitemap: https://alderoberge.com/design/sitemap.xml');
  });
});
