/**
 * Blog.tsx: the /blog page of the wiki, the list of posts about releases and how-tos, newest first.
 *
 * Where it lives: apps/site/src, the /blog route. Every Blue Design app should have a blog (see CLAUDE.md).
 * Problem: people who build on Blue Design want to know what changed and how to use it, in one dated list.
 * What it does: reads SITE_POSTS from blog-posts.ts and shows each post's date, title, summary and
 * tags. The RSS icon in the header points to the feed for readers who follow by feed reader.
 * Gotcha: to publish a post, add it to SITE_POSTS in blog-posts.ts. This page never edits the list itself.
 */

import { Link } from '@tanstack/react-router';
import { Rss } from 'lucide-react';
import type { ReactNode } from 'react';
import { postText, SITE_POSTS } from './blog-posts';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

export function Blog() {
  const t = useSiteT();
  const lang = useLang();
  const posts = [...SITE_POSTS].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return (
    <>
      <H1>{t('Site.Blog.Title')}</H1>
      <p className="m-0 mb-4 max-w-[48rem] text-[1.0625rem] text-mute">
        {t('Site.Blog.Description')}
      </p>
      <a
        href="/design/blog/rss.xml"
        className="mb-7 inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line bg-panel px-3.5 text-sm font-semibold text-acc hover:border-acc"
      >
        <Rss className="size-4" aria-hidden />
        {t('Site.Blog.Rss.Label')}
      </a>
      {posts.length === 0 ? (
        <p className="text-mute">{t('Site.Blog.Empty')}</p>
      ) : (
        <ul className="m-0 grid list-none gap-3.5 p-0">
          {posts.map((p) => {
            const text = postText(p, lang);
            return (
              <li
                key={p.slug}
                className="flex flex-col gap-1.5 rounded-blue-design border border-line bg-panel p-[18px]"
              >
                <Link className="font-semibold text-acc" to="/blog/$slug" params={{ slug: p.slug }}>
                  {text.title}
                </Link>
                <time className="text-sm text-mute" dateTime={p.date}>
                  {p.date}
                </time>
                <span className="text-sm text-mute">{text.summary}</span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
