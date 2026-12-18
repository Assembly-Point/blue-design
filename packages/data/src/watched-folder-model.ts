/**
 * watched-folder-model.ts: the rules behind the watched-folder card (interval choices and path display).
 *
 * Context: an app that watches a folder for new files needs two small rules: which scan intervals
 * the user can pick, and how a long path fits in a narrow card without losing its start or its end.
 * What it implements: INTERVAL_OPTIONS (the five intervals, in minutes) and truncateMiddle, which
 * keeps the head and the tail of a text and puts an ellipsis in the middle.
 * Gotcha: intervals are minutes, never seconds; the card passes the number back unchanged.
 */

export const INTERVAL_OPTIONS = [5, 15, 60, 360, 1440] as const;

export type IntervalMinutes = (typeof INTERVAL_OPTIONS)[number];

/** Keeps the start and the end of a long text and joins them with an ellipsis, at most `max` characters. */
export function truncateMiddle(text: string, max = 48): string {
  if (text.length <= max) return text;
  const keep = max - 1;
  const head = Math.ceil(keep / 2);
  const tail = keep - head;
  return `${text.slice(0, head)}…${text.slice(text.length - tail)}`;
}
