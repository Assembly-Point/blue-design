/**
 * wikiSearch.ts: finds the wiki pages that match a search text, in either language.
 *
 * Where it lives: apps/site/src, used by the Wiki page in Docs.tsx.
 * Problem: a reader who knows a word ("export", "thème") should reach the right guide without
 * scanning every card.
 * What it does: matches each query word against a topic's title, summary and body, ignoring case
 * and accents. A topic matches when every query word is found somewhere in it.
 * Gotcha: an empty or blank query returns every topic, so the list is never hidden by accident.
 */
import type { DocTopic, Lang } from './docTopics';

/** Lowercase and strip accents, so "Thème" finds "theme". */
export function normalizeSearchText(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** Topics whose title, summary or body contains every word of the query, in the given language. */
export function searchTopics(topics: DocTopic[], query: string, lang: Lang): DocTopic[] {
  const words = normalizeSearchText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return topics;
  return topics.filter((topic) => {
    const haystack = normalizeSearchText(
      [topic.title[lang], topic.subtitle[lang], topic.summary[lang], ...topic.body[lang]].join(' '),
    );
    return words.every((word) => haystack.includes(word));
  });
}
