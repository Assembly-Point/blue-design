import { describe, expect, it } from 'vitest';
import { BLOG_TAGS, SITE_POSTS } from './blog-posts';
import { filterByTag, isBlogTag, TAG_KEY, usedTags } from './blog-tags';

describe('filterByTag', () => {
  it('keeps only the posts with the tag', () => {
    const posts = filterByTag(SITE_POSTS, 'dogfooding');
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((p) => p.tags?.includes('dogfooding'))).toBe(true);
  });

  it('shows every post for a missing or unknown tag, never an empty page', () => {
    expect(filterByTag(SITE_POSTS, undefined)).toHaveLength(SITE_POSTS.length);
    expect(filterByTag(SITE_POSTS, 'no-such-tag')).toHaveLength(SITE_POSTS.length);
  });
});

describe('tags', () => {
  it('have a label key each', () => {
    for (const tag of BLOG_TAGS) expect(TAG_KEY[tag]).toMatch(/^Site\.Blog\.Tag\./);
  });

  it('are listed only when a post uses them', () => {
    expect(usedTags(SITE_POSTS).every((t) => isBlogTag(t))).toBe(true);
    expect(usedTags([])).toEqual([]);
  });
});
