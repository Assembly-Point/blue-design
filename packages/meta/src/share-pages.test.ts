import { describe, expect, it } from 'vitest';
import { ROUTES } from '../../../scripts/routes.mjs';
import { buildMeta } from './build.js';
import type { HeadTag } from './schema.js';
import { pageMeta, shareSlug } from './share-pages.js';

const pages = Object.entries(ROUTES).flatMap(([base, routes]) =>
  ['', ...routes].map((route) => ({ base, route })),
);

const metaValue = (tags: HeadTag[], key: string): string | undefined => {
  for (const t of tags) {
    if (t.tag !== 'meta') continue;
    if (t.attrs.property === key || t.attrs.name === key) return t.attrs.content;
  }
  return undefined;
};

describe('share tags on every route', () => {
  it('has a title, description, canonical, og and twitter tags in fr and en', () => {
    expect(pages.length).toBeGreaterThan(40);
    for (const { base, route } of pages) {
      for (const lang of ['fr', 'en'] as const) {
        const tags = buildMeta(pageMeta(base, route, lang));
        const requiredMeta = [
          'description',
          'og:type',
          'og:site_name',
          'og:locale',
          'og:title',
          'og:description',
          'og:url',
          'og:image',
          'og:image:width',
          'og:image:height',
          'og:image:alt',
          'twitter:card',
          'twitter:title',
          'twitter:description',
          'twitter:image',
          'twitter:image:alt',
        ];
        for (const key of requiredMeta) {
          expect(metaValue(tags, key), `${base}/${route} ${lang} ${key}`).toBeTruthy();
        }
        expect(metaValue(tags, 'twitter:card')).toBe('summary_large_image');
        expect(metaValue(tags, 'og:image:width')).toBe('1200');
        expect(metaValue(tags, 'og:image:height')).toBe('630');
        expect(metaValue(tags, 'og:locale')).toBe(lang === 'fr' ? 'fr_CA' : 'en_CA');
        expect(metaValue(tags, 'og:image')).toMatch(/^https:\/\/alderoberge\.com\/design.*\.png$/);
        const canonical = tags.find((t) => t.tag === 'link' && t.attrs.rel === 'canonical');
        expect(canonical && 'attrs' in canonical ? canonical.attrs.href : '').toMatch(
          /^https:\/\/alderoberge\.com\/design/,
        );
      }
    }
  });

  it('gives every route its own card, so no two pages share an image', () => {
    const images = pages.map(({ base, route }) => `${base}|${shareSlug(route)}`);
    expect(new Set(images).size).toBe(images.length);
  });
});
