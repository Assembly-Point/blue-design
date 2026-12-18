/**
 * BlogPost.tsx: one post of the blog, at /blog/<slug>.
 *
 * Problem: a post in the list needs its own page to be read and shared.
 * What it does: finds the post by slug in SITE_POSTS, shows its date, tags and text in the reader's
 * language (lists for "- " lines, French typography) and a link back to the list. An unknown slug shows a
 * not-found message with the same link.
 * Gotcha: the slug is read from the URL, so the post must also be listed in routes.mjs for the static build.
 */
import { frTypography } from '@blue-design/i18n';
import { Badge } from '@blue-design/ui';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatPostDate, groupBody } from './blog-body';
import { postText, SITE_POSTS } from './blog-posts';
import { isBlogTag, TAG_KEY } from './blog-tags';
import { useHandbookT } from './catalog.handbook';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

const BackLink = ({ label }: { label: string }) => (
  <Link
    to="/blog"
    className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-acc hover:underline"
  >
    <ArrowLeft className="size-4" aria-hidden />
    {label}
  </Link>
);

export function BlogPostPage() {
  const t = useSiteT();
  const h = useHandbookT();
  const lang = useLang();
  const fix = (s: string) => (lang === 'fr' ? frTypography(s) : s);
  const { slug } = useParams({ strict: false });
  const post = SITE_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <>
        <H1>{t('Site.Blog.NotFound.Title')}</H1>
        <p className="m-0 text-mute">{t('Site.Blog.NotFound.Description')}</p>
        <BackLink label={t('Site.Blog.Back.Action')} />
      </>
    );
  }

  const text = postText(post, lang);
  return (
    <article>
      <H1>{fix(text.title)}</H1>
      <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-mute">
        <time dateTime={post.date}>{formatPostDate(post.date, lang)}</time>
        {post.tags?.filter(isBlogTag).map((tg) => (
          <Link key={tg} to="/blog" search={{ tag: tg } as never} className="no-underline">
            <Badge tone="neutral">{h(TAG_KEY[tg])}</Badge>
          </Link>
        ))}
      </p>
      <p className="m-0 mt-3 max-w-[48rem] text-[1.0625rem] text-mute">{fix(text.summary)}</p>
      <div className="mt-5 flex max-w-[48rem] flex-col gap-3.5">
        {groupBody(text.body).map((block) =>
          block.kind === 'p' ? (
            <p key={block.text} className="m-0 leading-relaxed">
              {fix(block.text)}
            </p>
          ) : (
            <ul
              key={block.items.join('|')}
              className="m-0 flex list-disc flex-col gap-2 pl-5 leading-relaxed marker:text-acc"
            >
              {block.items.map((item) => (
                <li key={item}>{fix(item)}</li>
              ))}
            </ul>
          ),
        )}
      </div>
      <BackLink label={t('Site.Blog.Back.Action')} />
    </article>
  );
}
