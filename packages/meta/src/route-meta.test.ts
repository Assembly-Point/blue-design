/**
 * route-meta.test.ts: every route of the site gets its own link-preview tags, so no two pages share a card.
 * It reads the same ROUTES list the build uses (scripts/routes.mjs) and builds the tags with pageMeta and buildMeta.
 * A regression here means a pasted link would show the home page's title or card for a different page.
 */
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../../../scripts/routes.mjs';
import { buildMeta } from './build.js';
import type { HeadTag } from './schema.js';
import { pageMeta } from './share-pages.js';

interface Page {
  base: string;
  route: string;
  tags: HeadTag[];
}

const pages: Page[] = Object.entries(ROUTES).flatMap(([base, routes]) =>
  ['', ...routes].map((route) => ({ base, route, tags: buildMeta(pageMeta(base, route)) })),
);

/** The content of one <meta> tag by its property or name. */
function metaValue(tags: HeadTag[], key: string): string | undefined {
  for (const t of tags) {
    if (t.tag === 'meta' && (t.attrs.property === key || t.attrs.name === key)) {
      return t.attrs.content;
    }
  }
  return undefined;
}

/** The attributes of the first <link> with this rel. */
function linkOf(tags: HeadTag[], rel: string): Record<string, string> | undefined {
  for (const t of tags) {
    if (t.tag === 'link' && t.attrs.rel === rel) return t.attrs;
  }
  return undefined;
}

const canonicalOf = (tags: HeadTag[]) => linkOf(tags, 'canonical')?.href;

function titleOf(tags: HeadTag[]): string | undefined {
  for (const t of tags) {
    if (t.tag === 'title') return t.text;
  }
  return undefined;
}

function distinct(values: (string | undefined)[]): boolean {
  return new Set(values).size === values.length;
}

describe('per-route link previews', () => {
  it('builds one page for every route in the list', () => {
    expect(pages.length).toBeGreaterThan(40);
  });

  it('gives every route its own og:url, equal to its canonical URL', () => {
    for (const p of pages) {
      expect(metaValue(p.tags, 'og:url')).toBe(canonicalOf(p.tags));
    }
    expect(distinct(pages.map((p) => metaValue(p.tags, 'og:url')))).toBe(true);
  });

  it('gives every route its own og:title and <title>, matching each other', () => {
    for (const p of pages) {
      expect(metaValue(p.tags, 'og:title')).toBe(titleOf(p.tags));
    }
    expect(distinct(pages.map((p) => metaValue(p.tags, 'og:title')))).toBe(true);
  });

  it('points every route at its own 1200 x 630 card with alt text', () => {
    expect(distinct(pages.map((p) => metaValue(p.tags, 'og:image')))).toBe(true);
    for (const p of pages) {
      expect(metaValue(p.tags, 'og:image:width')).toBe('1200');
      expect(metaValue(p.tags, 'og:image:height')).toBe('630');
      expect(metaValue(p.tags, 'og:image:alt')).toBeTruthy();
      expect(metaValue(p.tags, 'twitter:card')).toBe('summary_large_image');
    }
  });

  it('ships a hex theme colour and a web manifest on every route', () => {
    for (const p of pages) {
      expect(metaValue(p.tags, 'theme-color')).toMatch(/^#[0-9a-f]{6}$/i);
      expect(linkOf(p.tags, 'manifest')?.href).toMatch(/\/manifest\.webmanifest$/);
    }
  });

  it('keeps every description within the 20 to 200 character range', () => {
    for (const p of pages) {
      const length = (metaValue(p.tags, 'description') ?? '').length;
      expect(length).toBeGreaterThanOrEqual(20);
      expect(length).toBeLessThanOrEqual(200);
    }
  });
});
