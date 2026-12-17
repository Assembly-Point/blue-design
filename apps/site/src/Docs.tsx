import { BookOpen, Code2 } from 'lucide-react';
import type { ReactNode } from 'react';

const H1 = ({ children }: { children: ReactNode }) => (
  <h1 className="m-0 mb-1.5 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight">
    {children}
  </h1>
);
const Lead = ({ children }: { children: ReactNode }) => (
  <p className="m-0 mb-7 max-w-[48rem] text-[1.0625rem] text-mute">{children}</p>
);

export interface DocTopic {
  slug: string;
  title: string;
  text: string;
}

// Topic pages are not written yet, so the cards are not links: a card must never lead nowhere.

export const WIKI_TOPICS: DocTopic[] = [
  {
    slug: 'elements',
    title: 'Elements',
    text: 'Circle, square, triangle and text: the building blocks.',
  },
  {
    slug: 'components',
    title: 'Components',
    text: 'Buttons, menus, inputs and popups, and how to use them.',
  },
  {
    slug: 'themes',
    title: 'Themes and language',
    text: 'Light, dark, skins, the yellow filter, French and English.',
  },
];

export const DEV_TOPICS: DocTopic[] = [
  { slug: 'architecture', title: 'Architecture', text: 'Layers, data flow, storage and sync.' },
  {
    slug: 'api',
    title: 'API',
    text: 'A human guide to the Worker API, next to the generated reference.',
  },
  { slug: 'contributing', title: 'Contributing', text: 'How to run, test and ship the packages.' },
];

function TopicList({ topics }: { topics: DocTopic[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3.5 p-0">
      {topics.map((t) => (
        <li
          key={t.slug}
          className="flex flex-col gap-1.5 rounded-apds border border-line bg-panel p-[18px]"
        >
          <span className="font-semibold">{t.title}</span>
          <span className="text-sm text-mute">{t.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function Wiki() {
  return (
    <>
      <H1>Wiki</H1>
      <Lead>How to use the app, written for people. One task or concept per page.</Lead>
      <h2 className="mb-2.5 mt-2 flex items-center gap-2 text-xl font-semibold">
        <BookOpen className="size-5 text-acc" aria-hidden />
        Guides
      </h2>
      <TopicList topics={WIKI_TOPICS} />
    </>
  );
}

export function Docs() {
  return (
    <>
      <H1>Developer docs</H1>
      <Lead>How the design system works under the hood, and how to build with it.</Lead>
      <h2 className="mb-2.5 mt-2 flex items-center gap-2 text-xl font-semibold">
        <Code2 className="size-5 text-acc" aria-hidden />
        Topics
      </h2>
      <TopicList topics={DEV_TOPICS} />
      <p className="mt-7 text-mute">
        Interactive API reference:{' '}
        <a className="text-acc" href="/design/api/docs">
          /design/api/docs
        </a>
      </p>
    </>
  );
}
