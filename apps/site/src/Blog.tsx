/**
 * Blog.tsx: the /blog page, the release notes and field notes of Ferme Bleuet, newest first.
 *
 * Where it lives: apps/site/src, the /blog route. Every Blue Design app should have a blog (see CLAUDE.md).
 * Problem: people who build on Blue Design, and people who buy the berries, want to know what changed in one
 * dated list, and to narrow it to one topic (releases, harvest, the dog).
 * What it does: reads SITE_POSTS from blog-posts.ts and shows each post's date, title, summary and tags.
 * A row of topic links filters the list through the ?tag= URL parameter, so a filtered view is a link.
 * The RSS icon points to the feed for readers who follow by feed reader.
 * Gotcha: to publish a post, add it to blog-farm-posts.ts. This page never edits the list itself.
 */

import { frTypography } from '@blue-design/i18n';
import { Badge, cn } from '@blue-design/ui';
import { Link, useSearch } from '@tanstack/react-router';
import { Rss } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatPostDate } from './blog-body';
import { postText, SITE_POSTS } from './blog-posts';
import { filterByTag, isBlogTag, TAG_KEY, usedTags } from './blog-tags';
import { useHandbookT } from './catalog.handbook';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

const chip =
  'inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm font-semibold no-underline';

export function Blog() {
  const t = useSiteT();
  const h = useHandbookT();
  const lang = useLang();
  const fix = (s: string) => (lang === 'fr' ? frTypography(s) : s);
  const { tag } = useSearch({ strict: false }) as { tag?: string };
  const active = isBlogTag(tag) ? tag : undefined;
  const posts = filterByTag(SITE_POSTS, active);
  const tags = usedTags(SITE_POSTS);
  return (
    <>
      <H1>{t('Site.Blog.Title')}</H1>
      <p className="m-0 mb-4 max-w-[48rem] text-[1.0625rem] text-mute">
        {t('Site.Blog.Description')}
      </p>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <a
          href="/design/blog/rss.xml"
          className="mr-1 inline-flex min-h-11 items-center gap-2 rounded-blue-design border border-line bg-panel px-3.5 text-sm font-semibold text-acc hover:border-acc"
        >
          <Rss className="size-4" aria-hidden />
          {t('Site.Blog.Rss.Label')}
        </a>
        <nav aria-label={h('Site.Blog.Filter.Group.Label')} className="flex flex-wrap gap-2">
          <Link
            to="/blog"
            aria-current={active ? undefined : 'page'}
            className={cn(
              chip,
              active
                ? 'border-line text-mute hover:border-acc hover:text-acc'
                : 'border-acc bg-acc/15 text-acc',
            )}
          >
            {h('Site.Blog.Filter.All.Label')}
          </Link>
          {tags.map((tg) => (
            <Link
              key={tg}
              to="/blog"
              search={{ tag: tg } as never}
              aria-current={active === tg ? 'page' : undefined}
              className={cn(
                chip,
                active === tg
                  ? 'border-acc bg-acc/15 text-acc'
                  : 'border-line text-mute hover:border-acc hover:text-acc',
              )}
            >
              {h(TAG_KEY[tg])}
            </Link>
          ))}
        </nav>
      </div>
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
                  {fix(text.title)}
                </Link>
                <span className="flex flex-wrap items-center gap-2 text-sm text-mute">
                  <time dateTime={p.date}>{formatPostDate(p.date, lang)}</time>
                  {p.tags?.filter(isBlogTag).map((tg) => (
                    <Badge key={tg} tone="neutral">
                      {h(TAG_KEY[tg])}
                    </Badge>
                  ))}
                </span>
                <span className="text-sm text-mute">{fix(text.summary)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
