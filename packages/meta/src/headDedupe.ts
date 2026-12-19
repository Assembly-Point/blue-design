/**
 * headDedupe.ts: finds the head elements that a <Meta> tag would duplicate.
 *
 * Why it exists: a static index.html (or a server-rendered head) already carries the same title, meta and
 * link tags. When <Meta> adds its own copies, every page ends up with two of each. The fix is to mark the
 * tags <Meta> renders with OWNED_ATTR and remove any unmarked tag with the same identity after mount.
 */
import type { buildMeta } from './build.js';

/** Marks an element that <Meta> rendered, so the dedupe step never removes it. */
export const OWNED_ATTR = 'data-apds-meta';

type HeadTag = ReturnType<typeof buildMeta>[number];

function quote(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** CSS selector for the element this head tag describes, or null when the tag has no identity to match. */
export function headSelector(tag: HeadTag): string | null {
  if (tag.tag === 'title') return 'title';
  if (tag.tag === 'meta') {
    if (tag.attrs.property) return `meta[property=${quote(tag.attrs.property)}]`;
    if (tag.attrs.name) return `meta[name=${quote(tag.attrs.name)}]`;
    return null;
  }
  if (tag.tag === 'link') {
    if (!tag.attrs.rel) return null;
    const rel = `link[rel=${quote(tag.attrs.rel)}]`;
    return tag.attrs.href ? `${rel}[href=${quote(tag.attrs.href)}]` : rel;
  }
  return null;
}

/** Elements already in the head that duplicate one of the tags and were not rendered by <Meta>. */
export function staleHeadNodes(head: ParentNode, tags: readonly HeadTag[]): Element[] {
  const stale: Element[] = [];
  for (const tag of tags) {
    const selector = headSelector(tag);
    if (!selector) continue;
    for (const el of head.querySelectorAll(selector)) {
      if (!el.hasAttribute(OWNED_ATTR)) stale.push(el);
    }
  }
  return stale;
}
