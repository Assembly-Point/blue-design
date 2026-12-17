import { describe, expect, it } from 'vitest';
import { postText, SITE_POSTS, type SitePost, toFeedPost } from './blog-posts';

const post = (over: Partial<SitePost> = {}): SitePost => ({
  slug: 'a-post',
  date: '2026-01-02',
  text: {
    fr: { title: 'Titre', summary: 'Résumé', body: ['Un.'] },
    en: { title: 'Title', summary: 'Summary', body: ['One.'] },
  },
  ...over,
});

describe('SITE_POSTS', () => {
  it('has unique lowercase hyphen slugs, ISO dates and both languages filled', () => {
    const slugs = SITE_POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const p of SITE_POSTS) {
      expect(p.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const lang of ['fr', 'en'] as const) {
        expect(p.text[lang].title).not.toBe('');
        expect(p.text[lang].summary).not.toBe('');
        expect(p.text[lang].body.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('postText', () => {
  it('returns the text for the reader language', () => {
    expect(postText(post(), 'en').title).toBe('Title');
    expect(postText(post(), 'fr').title).toBe('Titre');
  });

  it('falls back to French when the English text is missing', () => {
    const fr = post({
      text: { fr: { title: 'Titre', summary: 'S', body: [] } } as unknown as SitePost['text'],
    });
    expect(postText(fr, 'en').title).toBe('Titre');
  });
});

describe('toFeedPost', () => {
  it('gives the French text and keeps the date and tags for the feed', () => {
    const feed = toFeedPost(post({ tags: ['release'] }));
    expect(feed).toEqual({
      slug: 'a-post',
      title: 'Titre',
      summary: 'Résumé',
      date: '2026-01-02',
      tags: ['release'],
    });
  });
});
