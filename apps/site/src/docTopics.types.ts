/**
 * docTopics.types.ts: the shape of a handbook topic, kept apart so the topic lists can import it without a cycle.
 *
 * Context: see docTopics.ts. A topic is bilingual text plus optional code snippets, each of which can
 * name a live example that DocLive.tsx draws next to the code.
 */

export type Lang = 'fr' | 'en';
export type Bilingual = Record<Lang, string>;

/** The live examples DocLive.tsx can draw. A snippet names one so the reader sees the code working. */
export const LIVE_IDS = [
  'berry-shapes',
  'pie-table',
  'harvest-dialog',
  'ripe-tokens',
  'dawn-dusk',
  'offline-picking',
  'dog-kanban',
] as const;
export type LiveId = (typeof LIVE_IDS)[number];

export interface Snippet {
  /** Unique within its topic: anchors the snippet and keys the list. */
  id: string;
  /** One line above the code, in both languages. */
  caption: Bilingual;
  lang: 'tsx' | 'ts' | 'css' | 'bash' | 'text';
  /** Code is English and uses real exports of this repo; docTopics.test.ts checks the imports. */
  code: string;
  live?: LiveId;
}

export interface DocTopic {
  slug: string;
  group: 'wiki' | 'docs';
  title: Bilingual;
  /** The farm line under the title, for example "a berry is a circle". */
  subtitle: Bilingual;
  summary: Bilingual;
  body: Record<Lang, string[]>;
  snippets?: Snippet[];
  /** Draw the dogfooding callout (DOGFOOD.docs) above the text. */
  callout?: 'dogfood';
}
