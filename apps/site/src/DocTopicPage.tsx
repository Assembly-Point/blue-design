/**
 * DocTopicPage.tsx: one handbook topic, at /wiki/<slug> or /docs/<slug>.
 *
 * Where it lives: apps/site/src, mapped by router.tsx from docTopics.ts.
 * Problem: a concept page that only has paragraphs asks the reader to believe it. The handbook shows the
 * idea through the farm, then the code that does it, then the same code running.
 * What it does: title, the farm line, the summary, the dogfooding callout when the topic asks for it,
 * the paragraphs, then each snippet as a caption, a copyable code block and its live example.
 * Gotcha: the trail above the page (Layout) leads back to the index, so there is no back link here.
 */
import { frTypography } from '@blue-design/i18n';
import type { ReactNode } from 'react';
import { CodeBlock, DogfoodCallout, Inline } from './DocBits';
import { DocLive } from './DocLive';
import type { DocTopic } from './docTopics';
import { useLang } from './useLang';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">{children}</h1>
);

/** One topic page: text, then code and live examples. */
export function TopicPage({ topic }: { topic: DocTopic }) {
  const lang = useLang();
  const fix = (s: string) => (lang === 'fr' ? frTypography(s) : s);
  return (
    <article className="max-w-[48rem]">
      <H1>{topic.title[lang]}</H1>
      <p className="m-0 mb-2 text-lg font-semibold text-acc">{fix(topic.subtitle[lang])}</p>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">{fix(topic.summary[lang])}</p>
      {topic.callout === 'dogfood' ? <DogfoodCallout /> : null}
      {topic.body[lang].map((para) => (
        <p key={para.slice(0, 32)} className="m-0 mb-4 leading-relaxed">
          <Inline text={fix(para)} />
        </p>
      ))}
      {topic.snippets?.map((snippet) => (
        <section key={snippet.id} id={snippet.id} className="mt-8">
          <h2 className="m-0 mb-2.5 text-base font-semibold">{fix(snippet.caption[lang])}</h2>
          <CodeBlock code={snippet.code} />
          {snippet.live ? <DocLive id={snippet.live} /> : null}
        </section>
      ))}
    </article>
  );
}
