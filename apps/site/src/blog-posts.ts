/**
 * blog-posts.ts: the list of posts shown on the wiki blog, the one place to publish a post.
 *
 * Where it lives: apps/site/src. Read by Blog.tsx (the page) and by the RSS feed build.
 * Problem: release notes and how-tos should be easy to add, with the same shape every time, and
 * the page and the feed must never disagree about what was published.
 * What it does: defines SitePost (slug, dates, tags, and text in French and English) and the
 * SITE_POSTS array, newest first. postText picks the text for the reader's language.
 * Gotcha: a post needs both languages. The French is the source, so write it first.
 */
import { FARM_POSTS } from './blog-farm-posts';
import { parseBlogMarkdown } from './blog-markdown';

/** Language of a post's text. French is the source; English follows the same shape. */
export type PostLang = 'fr' | 'en';

/** Every tag a post may carry. Tags are language-neutral ids; the blog page shows a translated label for each. */
export const BLOG_TAGS = [
  'announcement',
  'release',
  'harvest',
  'field-notes',
  'dogfooding',
  'automations',
] as const;
export type BlogTag = (typeof BLOG_TAGS)[number];

/** The text of one post in one language. `body` is a list of paragraphs. */
export interface PostText {
  title: string;
  summary: string;
  body: string[];
}

/** A site blog post. Mirrors BlogPost in @blue-design/shell (kept local: the site does not depend on the shell package). */
export interface SitePost {
  slug: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  tags?: string[];
  text: Record<PostLang, PostText>;
}

/** Posts written in TypeScript (the original form) live in blog-farm-posts.ts. Markdown posts in content/blog are merged into SITE_POSTS. */
const CODE_POSTS: SitePost[] = FARM_POSTS;

/** Markdown posts: content/blog/<slug>.md, read at build time (see blog-markdown.ts for the format). */
const MARKDOWN_SOURCES = import.meta.glob('../../../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const MARKDOWN_POSTS: SitePost[] = Object.entries(MARKDOWN_SOURCES).map(([file, source]) =>
  parseBlogMarkdown(source, file.slice(file.lastIndexOf('/') + 1).replace(/\.md$/, '')),
);

/** Site blog posts, newest first. Add a post in content/blog or CODE_POSTS; the page and the feed both read this list. */
export const SITE_POSTS: SitePost[] = [...CODE_POSTS, ...MARKDOWN_POSTS].sort((a, b) =>
  a.date < b.date ? 1 : a.date > b.date ? -1 : 0,
);

/** The text of a post in the reader's language, falling back to French. */
export function postText(post: SitePost, lang: PostLang): PostText {
  return post.text[lang] ?? post.text.fr;
}

/** The post as the feed builder needs it (French by default, the feed's language). */
export function toFeedPost(post: SitePost, lang: PostLang = 'fr') {
  const t = postText(post, lang);
  return { slug: post.slug, title: t.title, summary: t.summary, date: post.date, tags: post.tags };
}
