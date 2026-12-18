import { describe, expect, it } from 'vitest';
import { BLOG_TAGS, postText, SITE_POSTS, type SitePost, toFeedPost } from './blog-posts';
import { num, SEASON } from './blog-stats';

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

describe('the blog posts', () => {
  const all = SITE_POSTS.flatMap((p) =>
    (['fr', 'en'] as const).flatMap((l) => [p.text[l].title, p.text[l].summary, ...p.text[l].body]),
  );

  it('read like a real product: at least five posts, newest first', () => {
    expect(SITE_POSTS.length).toBeGreaterThanOrEqual(5);
    const dates = SITE_POSTS.map((p) => p.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('have the same paragraphs in French and English and only known tags', () => {
    for (const p of SITE_POSTS) {
      expect(p.text.fr.body.length).toBe(p.text.en.body.length);
      expect(p.tags?.length ?? 0).toBeGreaterThan(0);
      for (const tag of p.tags ?? []) expect(BLOG_TAGS).toContain(tag);
    }
  });

  it('never use an em dash', () => {
    for (const text of all) expect(text).not.toContain('—');
  });

  it('quote the season numbers computed from the sample farm data', () => {
    const harvest = SITE_POSTS.find((p) => p.slug === 'harvest-2026');
    expect(harvest?.text.en.summary).toContain(num(SEASON.estimatedKg, 'en'));
    expect(harvest?.text.fr.summary).toContain(num(SEASON.estimatedKg, 'fr'));
  });

  it('tag the dogfooding post and title it after the design practice, not the farm', () => {
    const qa = SITE_POSTS.find((p) => p.slug === 'why-our-dog-is-our-qa');
    expect(qa?.tags).toContain('dogfooding');
    expect(qa?.text.en.title).toContain('Dogfooding');
    expect(qa?.text.fr.title).toContain('Dogfooding');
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
