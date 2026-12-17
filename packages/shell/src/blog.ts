/**
 * blog.ts: the data and feed rules for an app's blog (release notes, how-tos).
 *
 * Context: every APDS app follows the same URL tree, and /blog is part of it (release notes, how-tos,
 * RSS). The posts are data the app ships, and this file turns them into a sorted list and an RSS feed.
 * What it implements: BlogPost (title, date, body and link details), FeedOptions (the feed title, the
 * site address and language), sortPosts (newest first) and buildRss (an RSS document for the posts).
 * Gotcha: `date` is ISO (YYYY-MM-DD) so it sorts as text. Any other date format sorts wrongly.
 */
export interface BlogPost {
  slug: string;
  title: string;
  summary: string;
  date: string;
  tags?: string[];
}

export interface FeedOptions {
  /** Feed title, usually the app name. */
  title: string;
  /** Public origin, e.g. https://alderoberge.com (no trailing slash). */
  origin: string;
  /** Path of the blog, e.g. /design/blog. */
  blogPath: string;
  description: string;
  /** BCP 47 tag, e.g. fr-CA or en. */
  language: string;
}

/** Newest first. Returns a new array; the input is not mutated. */
export function sortPosts(posts: readonly BlogPost[]): BlogPost[] {
  return [...posts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const escapeXml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c] ?? c,
  );

/** RSS 2.0 feed for a list of posts. Pure: the caller decides where to write it. */
export function buildRss(posts: readonly BlogPost[], opts: FeedOptions): string {
  const base = `${opts.origin}${opts.blogPath}`;
  const items = sortPosts(posts).map((p) => {
    const link = `${base}/${p.slug}`;
    const pubDate = new Date(`${p.date}T12:00:00Z`).toUTCString();
    const categories = (p.tags ?? [])
      .map((t) => `      <category>${escapeXml(t)}</category>`)
      .join('\n');
    return [
      '    <item>',
      `      <title>${escapeXml(p.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${pubDate}</pubDate>`,
      `      <description>${escapeXml(p.summary)}</description>`,
      categories,
      '    </item>',
    ]
      .filter((line) => line !== '')
      .join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(opts.title)}</title>`,
    `    <link>${escapeXml(base)}</link>`,
    `    <description>${escapeXml(opts.description)}</description>`,
    `    <language>${escapeXml(opts.language)}</language>`,
    `    <atom:link href="${escapeXml(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
