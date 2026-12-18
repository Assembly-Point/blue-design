/**
 * docTopics.ts: the types of the handbook topics, and the lists the pages and the side menu read.
 *
 * Context: each topic has a page at /wiki/<slug> or /docs/<slug>. The text lives in docTopics.wiki.ts and
 * docTopics.dev.ts, not in i18n.ts, because it is long. French is written first, English keeps the same
 * paragraph count. Every topic explains one design-system idea through the blueberry farm.
 * Gotcha: a topic must never link to a page that does not exist; docTopics.test.ts checks that every
 * topic has a route in scripts/routes.mjs. This file stays plain data (no React), so tests and search
 * can import it. The live examples are drawn by DocLive.tsx from the ids named here.
 */
import { DEV_TOPICS } from './docTopics.dev';
import type { DocTopic } from './docTopics.types';
import { WIKI_TOPICS } from './docTopics.wiki';

export type { Bilingual, DocTopic, Lang, LiveId, Snippet } from './docTopics.types';
export { LIVE_IDS } from './docTopics.types';
export { DEV_TOPICS, WIKI_TOPICS };

export const ALL_TOPICS: DocTopic[] = [...WIKI_TOPICS, ...DEV_TOPICS];

/** The URL path of a topic page, relative to the app base (/design). */
export function topicPath(t: DocTopic): string {
  return `${t.group}/${t.slug}`;
}
