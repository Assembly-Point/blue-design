/**
 * blog-feed.test.mjs: each app's feed points at its own blog.
 * Why: a feed for /design/demo must link to /design/demo/blog, not to the wiki's blog.
 */
import { describe, expect, it } from 'vitest';
import { buildRss } from '../packages/shell/src/blog.ts';
import { feedOptions, SITE_APP } from './blog-feed.mjs';

describe('feedOptions', () => {
  it('puts the blog under the app base', () => {
    expect(feedOptions(SITE_APP).blogPath).toBe('/design/blog');
    expect(feedOptions({ ...SITE_APP, base: '/design/demo' }).blogPath).toBe('/design/demo/blog');
  });

  it('gives a feed whose self link is the app own rss.xml', () => {
    const xml = buildRss([], feedOptions({ ...SITE_APP, base: '/design/demo' }));
    expect(xml).toContain('href="https://alderoberge.com/design/demo/blog/rss.xml"');
    expect(xml).toContain('<language>fr-CA</language>');
  });
});
