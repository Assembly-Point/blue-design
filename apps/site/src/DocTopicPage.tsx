import { frTypography } from '@blue-design/i18n';
import type { ReactNode } from 'react';
import type { DocTopic } from './docTopics';
import { useLang } from './useLang';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);

/** One topic page: short text. The trail above it (Layout) leads back to its index. */
export function TopicPage({ topic }: { topic: DocTopic }) {
  const lang = useLang();
  const fix = (s: string) => (lang === 'fr' ? frTypography(s) : s);
  return (
    <article className="max-w-[48rem]">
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
