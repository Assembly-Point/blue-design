import { Rss } from 'lucide-react';
import type { ReactNode } from 'react';
import { SITE_POSTS } from './blog-posts';
import { useSiteT } from './i18n';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

export function Blog() {
  const t = useSiteT();
  const posts = SITE_POSTS;
  return (
    <>
      <H1>{t('blog.title')}</H1>
      <p className="m-0 mb-4 max-w-[48rem] text-[1.0625rem] text-mute">{t('blog.lead')}</p>
      <a
        href="/design/blog/rss.xml"
        className="mb-7 inline-flex min-h-11 items-center gap-2 rounded-apds border border-line bg-panel px-3.5 text-sm font-semibold text-acc hover:border-acc"
      >
        <Rss className="size-4" aria-hidden />
        {t('blog.rss')}
      </a>
      {posts.length === 0 ? (
        <p className="text-mute">{t('blog.empty')}</p>
      ) : (
        <ul className="m-0 grid list-none gap-3.5 p-0">
          {posts.map((p) => (
            <li
              key={p.slug}
              className="flex flex-col gap-1.5 rounded-apds border border-line bg-panel p-[18px]"
            >
              <a className="font-semibold text-acc" href={`/design/blog/${p.slug}`}>
                {p.title}
              </a>
              <time className="text-sm text-mute" dateTime={p.date}>
                {p.date}
              </time>
              <span className="text-sm text-mute">{p.summary}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
