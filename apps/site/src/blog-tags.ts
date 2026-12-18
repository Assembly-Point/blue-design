/**
 * blog-tags.ts: the translated label of each blog tag, and the tag filter rule.
 *
 * Where it lives: apps/site/src, used by Blog.tsx and BlogPost.tsx.
 * Problem: tags are language-neutral ids in the posts, but a reader must see "Notes de champ" or "Field notes".
 * What it does: maps each tag id to its catalog key, and filters a post list by one tag (the ?tag= URL
 * parameter), ignoring a tag nobody uses so a stale link shows the whole list instead of an empty page.
 */

import { BLOG_TAGS, type BlogTag, type SitePost } from './blog-posts';
import type { HandbookKey } from './catalog.handbook';

export const TAG_KEY: Record<BlogTag, HandbookKey> = {
  announcement: 'Site.Blog.Tag.Announcement.Label',
  release: 'Site.Blog.Tag.Release.Label',
  harvest: 'Site.Blog.Tag.Harvest.Label',
  'field-notes': 'Site.Blog.Tag.FieldNotes.Label',
  dogfooding: 'Site.Blog.Tag.Dogfooding.Label',
  automations: 'Site.Blog.Tag.Automations.Label',
};

export const isBlogTag = (value: unknown): value is BlogTag =>
  typeof value === 'string' && (BLOG_TAGS as readonly string[]).includes(value);

/** Posts carrying the tag; an unknown or missing tag returns every post. */
export function filterByTag(posts: readonly SitePost[], tag: unknown): SitePost[] {
  if (!isBlogTag(tag)) return [...posts];
  return posts.filter((p) => p.tags?.includes(tag));
}

/** Tags that at least one post uses, in the fixed order of BLOG_TAGS. */
export function usedTags(posts: readonly SitePost[]): BlogTag[] {
  return BLOG_TAGS.filter((tag) => posts.some((p) => p.tags?.includes(tag)));
}
