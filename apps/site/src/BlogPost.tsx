/**
 * BlogPost.tsx: one post of the blog, at /blog/<slug>.
 *
 * Problem: a post in the list needs its own page to be read and shared.
 * What it does: finds the post by slug in SITE_POSTS, shows its text in the reader's language and a
 * link back to the list. An unknown slug shows a not-found message with the same link.
 * Gotcha: the slug is read from the URL, so the post must also be listed in routes.mjs for the static build.
 */
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { postText, SITE_POSTS } from './blog-posts';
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
  const lang = useLang();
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
      <H1>{text.title}</H1>
      <time className="text-sm text-mute" dateTime={post.date}>
        {post.date}
      </time>
      <p className="m-0 mt-3 max-w-[48rem] text-[1.0625rem] text-mute">{text.summary}</p>
      <div className="mt-5 flex max-w-[48rem] flex-col gap-3.5">
        {text.body.map((paragraph) => (
          <p key={paragraph} className="m-0 leading-relaxed">
            {paragraph}
          </p>
        ))}
      </div>
      <BackLink label={t('Site.Blog.Back.Action')} />
    </article>
  );
}
