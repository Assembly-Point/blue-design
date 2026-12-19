import { describe, expect, it } from 'vitest';
import {
  type HeadElementLike,
  META_MANAGED_ATTR,
  removeStaticDuplicates,
  selectorFor,
} from './headDedupe.js';
import type { HeadTag } from './schema.js';

interface FakeEl extends HeadElementLike {
  selector: string;
  managed: boolean;
  removed: boolean;
}

/** A head with a fixed list of elements; querySelectorAll matches the exact selector each tag produces. */
function fakeHead(els: { selector: string; managed?: boolean }[]) {
  const all: FakeEl[] = els.map(
    (e): FakeEl => ({
      selector: e.selector,
      managed: e.managed ?? false,
      removed: false,
      hasAttribute: (name: string) => name === META_MANAGED_ATTR && (e.managed ?? false),
      remove() {
        this.removed = true;
      },
    }),
  );
  return {
    all,
    head: {
      querySelectorAll: (selector: string) =>
        all.filter((el) => el.selector === selector && !el.removed),
    },
  };
}

describe('selectorFor', () => {
  it('matches meta tags by property or name, and link tags by rel', () => {
    expect(selectorFor({ tag: 'meta', attrs: { property: 'og:title', content: 'x' } })).toBe(
      'meta[property="og:title"]',
    );
    expect(selectorFor({ tag: 'meta', attrs: { name: 'description', content: 'x' } })).toBe(
      'meta[name="description"]',
    );
    expect(selectorFor({ tag: 'link', attrs: { rel: 'canonical', href: '/' } })).toBe(
      'link[rel="canonical"]',
    );
  });

  it('has no selector for JSON-LD scripts', () => {
    expect(
      selectorFor({ tag: 'script', attrs: { type: 'application/ld+json' }, text: '{}' }),
    ).toBeNull();
  });
});

describe('removeStaticDuplicates', () => {
  const tags: HeadTag[] = [
    { tag: 'title', text: 'Page' },
    { tag: 'meta', attrs: { property: 'og:title', content: 'Page' } },
    { tag: 'link', attrs: { rel: 'canonical', href: 'https://example.test/' } },
  ];

  it('removes the static copies and keeps the ones <Meta> rendered', () => {
    const { all, head } = fakeHead([
      { selector: 'title' },
      { selector: 'title', managed: true },
      { selector: 'meta[property="og:title"]' },
      { selector: 'meta[property="og:title"]', managed: true },
      { selector: 'link[rel="canonical"]' },
      { selector: 'link[rel="canonical"]', managed: true },
    ]);
    removeStaticDuplicates(head, tags);
    expect(all.filter((el) => el.removed).map((el) => el.managed)).toEqual([false, false, false]);
    expect(all.filter((el) => !el.removed).every((el) => el.managed)).toBe(true);
  });

  it('leaves tags that <Meta> does not render alone', () => {
    const { all, head } = fakeHead([{ selector: 'link[rel="icon"]' }]);
    removeStaticDuplicates(head, tags);
    expect(all[0]?.removed).toBe(false);
  });
});
