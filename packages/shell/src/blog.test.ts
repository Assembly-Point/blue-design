import { describe, expect, it } from 'vitest';
import { type BlogPost, buildRss, sortPosts } from './blog';

const posts: BlogPost[] = [
  { slug: 'old', title: 'Old & <new>', summary: 'a "quote"', date: '2026-01-02' },
  { slug: 'new', title: 'New', summary: 'Fresh', date: '2026-03-04', tags: ['release'] },
];

const opts = {
  title: 'Demo',
  origin: 'https://alderoberge.com',
  blogPath: '/design/blog',
  description: 'Posts',
  language: 'fr-CA',
};

describe('sortPosts', () => {
  it('returns newest first without mutating the input', () => {
    expect(sortPosts(posts).map((p) => p.slug)).toEqual(['new', 'old']);
    expect(posts[0]?.slug).toBe('old');
  });
});

describe('buildRss', () => {
  it('escapes text and lists items newest first with absolute links', () => {
    const xml = buildRss(posts, opts);
    expect(xml).toContain('<title>Old &amp; &lt;new&gt;</title>');
    expect(xml).toContain('<description>a &quot;quote&quot;</description>');
    expect(xml).toContain('<link>https://alderoberge.com/design/blog/new</link>');
    expect(xml.indexOf('/blog/new')).toBeLessThan(xml.indexOf('/blog/old'));
    expect(xml).toContain('<category>release</category>');
  });

  it('produces a feed with no items when there are no posts', () => {
    const xml = buildRss([], opts);
    expect(xml).not.toContain('<item>');
    expect(xml).toContain('<language>fr-CA</language>');
  });
});
