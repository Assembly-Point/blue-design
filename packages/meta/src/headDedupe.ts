/**
 * headDedupe.ts: removes head tags that the static HTML already carries but <Meta> now owns.
 *
 * Where it lives: packages/meta. <Meta> renders the page's tags with React, and React adds them to the head
 * next to the copies in index.html. Without this, every page ends up with two of each title, canonical and
 * og or twitter tag. This helper removes the copies React did not write, so the head holds one set.
 *
 * Worth knowing: a tag is "ours" when <Meta> set the data-meta-managed attribute on it. Icons and manifest
 * links that <Meta> does not render are left alone.
 */
import type { HeadTag } from './schema.js';

/** Attribute that marks a head element as rendered by <Meta>. */
export const META_MANAGED_ATTR = 'data-meta-managed';

/** The minimal part of a document head this helper uses (a real Element list or a test double). */
export interface HeadLike {
  querySelectorAll(selector: string): Iterable<HeadElementLike>;
}

/** The minimal part of a head element this helper uses. */
export interface HeadElementLike {
  hasAttribute(name: string): boolean;
  remove(): void;
}

/** The CSS selector that matches the static copy of one tag, or null when the tag has none to match. */
export function selectorFor(tag: HeadTag): string | null {
  if (tag.tag === 'title') return 'title';
  if (tag.tag === 'script') return null;
  if (tag.tag === 'meta') {
    const key = tag.attrs.property !== undefined ? 'property' : 'name';
    const value = tag.attrs[key];
    return value === undefined ? null : `meta[${key}="${value}"]`;
  }
  const rel = tag.attrs.rel;
  return rel === undefined ? null : `link[rel="${rel}"]`;
}

/** Removes every head element matching one of the tags that <Meta> did not render itself. */
export function removeStaticDuplicates(head: HeadLike, tags: readonly HeadTag[]): void {
  for (const tag of tags) {
    const selector = selectorFor(tag);
    if (selector === null) continue;
    for (const el of head.querySelectorAll(selector)) {
      if (!el.hasAttribute(META_MANAGED_ATTR)) el.remove();
    }
  }
}
