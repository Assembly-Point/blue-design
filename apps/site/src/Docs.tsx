import { Input } from '@blue-design/ui';
import { Link } from '@tanstack/react-router';
/**
 * Docs.tsx: the wiki's documentation pages, the reference a developer reads before building with Blue Design.
 *
 * Where it lives: apps/site/src, the /wiki and /docs routes of the site (router.tsx maps them).
 * Problem: a new teammate needs a reference that explains the framework's pieces, not only a demo.
 * What it does: exports Wiki and Docs, the two wiki entry points, one with a book icon for the
 * overview and one with a code icon for the reference.
 * Gotcha: the route paths are the public URLs. Renaming one breaks every link to it, so add a redirect first.
 */
import { BookOpen, Code2 } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { DEV_TOPICS, type DocTopic, topicPath, WIKI_TOPICS } from './docTopics';
import { useSiteT } from './i18n';
import { useLang } from './useLang';
import { searchTopics } from './wikiSearch';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);
const Lead = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{children}</p>
);

function TopicList({ topics }: { topics: DocTopic[] }) {
  const lang = useLang();
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5 p-0">
      {topics.map((t) => (
        <li key={t.slug}>
          <Link
            to={`/${topicPath(t)}`}
            className="flex h-full flex-col gap-1.5 rounded-blue-design border border-line bg-panel p-[18px] text-fg no-underline hover:border-acc"
          >
            <span className="font-semibold">{t.title[lang]}</span>
            <span className="text-sm text-mute">{t.summary[lang]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Wiki() {
  const t = useSiteT();
  const lang = useLang();
  const [query, setQuery] = useState('');
  const results = searchTopics(WIKI_TOPICS, query, lang);
  return (
    <>
      <H1>{t('Site.Wiki.Title')}</H1>
      <Lead>{t('Site.Wiki.Description')}</Lead>
      <h2 className="mb-2.5 mt-2 flex items-center gap-2 text-xl font-semibold">
        <BookOpen className="size-5 text-acc" aria-hidden />
        {t('Site.Wiki.Guides.Title')}
      </h2>
      <Input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('Site.Wiki.Search.Placeholder')}
        label={t('Site.Wiki.Search.Label')}
        className="mb-4 max-w-[28rem]"
      />
      {results.length > 0 ? (
        <TopicList topics={results} />
      ) : (
        <p className="m-0 text-mute">{t('Site.Wiki.Search.Empty')}</p>
      )}
    </>
  );
}

export function Docs() {
  const t = useSiteT();
  return (
    <>
      <H1>{t('Site.Docs.Title')}</H1>
      <Lead>{t('Site.Docs.Description')}</Lead>
      <h2 className="mb-2.5 mt-2 flex items-center gap-2 text-xl font-semibold">
        <Code2 className="size-5 text-acc" aria-hidden />
        {t('Site.Docs.Topics.Title')}
      </h2>
      <TopicList topics={DEV_TOPICS} />
      <p className="mt-7 text-mute">
        {t('Site.Docs.Api.Label')}{' '}
        <a className="text-acc underline" href="/design/api/docs">
          /design/api/docs
        </a>
      </p>
    </>
  );
}
