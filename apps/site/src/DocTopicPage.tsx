import { frTypography } from '@apds/i18n';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import type { DocTopic } from './docTopics';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

/** One topic page: short text, a link back to its index. Built once per topic in router.tsx. */
export function TopicPage({ topic }: { topic: DocTopic }) {
  const t = useSiteT();
  const lang = useLang();
  const back = topic.group === 'wiki' ? '/wiki' : '/docs';
  const indexLabel = topic.group === 'wiki' ? t('wiki.title') : t('docs.title');
  const fix = (s: string) => (lang === 'fr' ? frTypography(s) : s);
  return (
    <article className="max-w-[48rem]">
      <p className="m-0 mb-3 text-sm">
        <Link className="text-acc" to={back}>
          {indexLabel}
        </Link>
      </p>
      <H1>{topic.title[lang]}</H1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">{topic.summary[lang]}</p>
      {topic.body[lang].map((para) => (
        <p key={para.slice(0, 32)} className="m-0 mb-4 leading-relaxed">
          {fix(para)}
        </p>
      ))}
    </article>
  );
}

/** The route component for one topic: router.tsx makes one route per topic, so no link leads nowhere. */
export function topicRoute(topic: DocTopic) {
  return function TopicRoute() {
    return <TopicPage topic={topic} />;
  };
}
