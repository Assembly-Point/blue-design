/**
 * blog-feed.mjs: writes an app's blog feed (rss.xml) from that app's posts.
 *
 * Problem: readers follow a blog in a feed reader, so the feed must exist as a static file after the build.
 * What it does: feedOptions(app) turns an app description (base path, title, language, post module) into the
 * options buildRss needs, so every app gets its own feed at `${base}/blog/rss.xml`. writeBlogFeed loads the
 * posts and buildRss through Vite's SSR loader, so the TypeScript sources run as they are, and writes rss.xml.
 * Gotcha: SITE_APP (the wiki at /design) is the only app with posts today. Vite is closed again right after, even on error.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

export const ORIGIN = 'https://alderoberge.com';

/** The site app (wiki, docs, demos at /design). Other apps pass their own description to writeBlogFeed. */
export const SITE_APP = {
  base: '/design',
  title: 'Blogue Blue Design',
  description: 'Notes de version, tutoriels et nouvelles.',
  language: 'fr-CA',
  posts: '/apps/site/src/blog-posts.ts',
};

/** The buildRss options for one app: its blog lives at `${base}/blog`. */
export function feedOptions(app, origin = ORIGIN) {
  return {
    title: app.title,
    origin,
    blogPath: `${app.base}/blog`,
    description: app.description,
    language: app.language,
  };
}

/** Writes `${outDir}/rss.xml` for the given app and returns its path. */
export async function writeBlogFeed(outDir, app = SITE_APP) {
  const server = await createServer({
    configFile: false,
    root: process.cwd(),
    logLevel: 'silent',
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
  });
  try {
    const posts = await server.ssrLoadModule(app.posts);
    const feed = await server.ssrLoadModule('/packages/shell/src/blog.ts');
    const xml = feed.buildRss(
      posts.SITE_POSTS.map((p) => posts.toFeedPost(p)),
      feedOptions(app),
    );
    mkdirSync(outDir, { recursive: true });
    const file = `${outDir}/rss.xml`;
    writeFileSync(file, xml);
    return file;
  } finally {
    await server.close();
  }
}
