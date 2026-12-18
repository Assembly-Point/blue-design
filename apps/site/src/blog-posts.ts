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
import { parseBlogMarkdown } from './blog-markdown';

/** Language of a post's text. French is the source; English follows the same shape. */
export type PostLang = 'fr' | 'en';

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

/** Posts written in TypeScript (the original form). Markdown posts in content/blog are merged into SITE_POSTS. */
const CODE_POSTS: SitePost[] = [
  {
    slug: 'welcome',
    date: '2026-12-17',
    tags: ['annonce'],
    text: {
      fr: {
        title: 'Bienvenue au blogue',
        summary: 'Notes de version, tutoriels et nouvelles, du plus récent au plus ancien.',
        body: [
          'Le blogue publie les notes de version, les tutoriels et les nouvelles de l’application.',
          'Le flux RSS de cette page vous permet de suivre les nouveaux billets dans votre lecteur.',
        ],
      },
      en: {
        title: 'Welcome to the blog',
        summary: 'Release notes, how-tos and news, newest first.',
        body: [
          'The blog publishes release notes, how-tos and news about the app.',
          'The RSS feed on this page lets you follow new posts in your reader.',
        ],
      },
    },
  },
];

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
