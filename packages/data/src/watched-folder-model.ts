/**
 * watched-folder-model.ts: the rules behind the watched-folder card (interval choices and path display).
 *
 * Context: an app that watches a folder for new files needs two small rules: which scan intervals
 * the user can pick, and how a long path fits in a narrow card without losing its start or its end.
 * What it implements: INTERVAL_OPTIONS (the five intervals, in minutes) and splitPathTail, which
 * keeps the end of a path visible while the start is cut by CSS.
 * Gotcha: intervals are minutes, never seconds; the card passes the number back unchanged.
 */

export const INTERVAL_OPTIONS = [5, 15, 60, 360, 1440] as const;

export type IntervalMinutes = (typeof INTERVAL_OPTIONS)[number];

/**
 * Splits a path into the part that may be cut and its last `tailLength` characters, which always stay
 * visible. The card renders head with a CSS ellipsis and tail unshrunk, so a narrow card keeps the folder name.
 */
export function splitPathTail(text: string, tailLength = 14): { head: string; tail: string } {
  const cut = Math.max(0, text.length - tailLength);
  return { head: text.slice(0, cut), tail: text.slice(cut) };
}
