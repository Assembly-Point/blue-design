/**
 * blog-feed.mjs: writes the blog's RSS feed (rss.xml) from the site's posts.
 *
 * Problem: readers follow a blog in a feed reader, so the feed must exist as a static file after the build.
 * What it does: loads SITE_POSTS and buildRss through Vite's SSR loader, so the TypeScript sources run as
 * they are (no copy of the post list), and writes rss.xml into the given folder.
 * Gotcha: the feed is French (the source language). Vite is closed again right after, even on error.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const FEED = {
  title: 'Blogue APDS',
  origin: 'https://alderoberge.com',
  blogPath: '/design/blog',
  description: 'Notes de version, tutoriels et nouvelles.',
  language: 'fr-CA',
};

/** Writes `${outDir}/rss.xml` and returns its path. */
export async function writeBlogFeed(outDir) {
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const posts = await server.ssrLoadModule('/apps/site/src/blog-posts.ts');
    const feed = await server.ssrLoadModule('/packages/shell/src/blog.ts');
    const xml = feed.buildRss(
      posts.SITE_POSTS.map((p) => posts.toFeedPost(p)),
      FEED,
    );
    mkdirSync(outDir, { recursive: true });
    const file = `${outDir}/rss.xml`;
    writeFileSync(file, xml);
    return file;
  } finally {
    await server.close();
  }
}
