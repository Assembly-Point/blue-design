/**
 * inbox.ts: the pure rules that decide which notifications the inbox shows, and in what order.
 *
 * Where it lives: packages/feedback, used by Bell.tsx. It has no React and no DOM, so every
 * rule can be tested with plain data.
 *
 * What it gives you: InboxFilter (level, unread only, free-text query), noFilter as the empty
 * filter, isFiltered() to show a "filters on" hint, and filterInbox() which returns the rows to
 * display, grouped in InboxGroup blocks. The free-text query uses fuzzyMatch from @blue-design/commands,
 * so a typo still finds the notification.
 *
 * Worth knowing: the filter is applied to the list as given, never to the store itself, so
 * clearing a filter never loses a notification.
 */
import { fuzzyMatch } from '@blue-design/commands';
import type { Lang } from './catalog';
import { msg } from './catalog';
import type { Level, Notification } from './store';

export interface InboxFilter {
  level: Level | 'all';
  unreadOnly: boolean;
  query: string;
}

export interface InboxRow {
  item: Notification;
  /** Indices in `item.title` to highlight. */
  titleHits: number[];
  score: number;
}

export const noFilter: InboxFilter = { level: 'all', unreadOnly: false, query: '' };

export const isFiltered = (f: InboxFilter) => f.level !== 'all' || f.unreadOnly || !!f.query.trim();

/** Level, unread and fuzzy search over title, body and source. Search ranks by score, else keeps order. */
export function filterInbox(items: readonly Notification[], f: InboxFilter): InboxRow[] {
  const q = f.query.trim();
  const rows: InboxRow[] = [];
  for (const item of items) {
    if (f.level !== 'all' && item.level !== f.level) continue;
    if (f.unreadOnly && item.read) continue;
    if (!q) {
      rows.push({ item, titleHits: [], score: 0 });
      continue;
    }
    const t = fuzzyMatch(q, item.title);
    const rest = [item.body, item.source].filter(Boolean).map((x) => fuzzyMatch(q, x as string));
    const other = rest.find((m) => m);
    if (!t && !other) continue;
    rows.push({
      item,
      titleHits: t?.indices ?? [],
      score: t ? t.score : (other?.score ?? 0) * 0.6,
    });
  }
  return q ? rows.sort((a, b) => b.score - a.score || b.item.at - a.item.at) : rows;
}

export interface InboxGroup {
  key: 'today' | 'earlier';
  rows: InboxRow[];
}

const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** Today / Earlier, empty groups dropped, order inside a group kept. */
export function groupByDay(rows: readonly InboxRow[], now: number): InboxGroup[] {
  const cut = startOfDay(now);
  const today = rows.filter((r) => r.item.at >= cut);
  const earlier = rows.filter((r) => r.item.at < cut);
  return [
    ...(today.length ? [{ key: 'today' as const, rows: today }] : []),
    ...(earlier.length ? [{ key: 'earlier' as const, rows: earlier }] : []),
  ];
}

export type DayKey = 'today' | 'yesterday' | 'earlier';

/** Today / yesterday / earlier by `at`, keys only, order kept, empty groups dropped. */
export function groupItemsByDay<T extends { at: number }>(
  items: readonly T[],
  now: number,
): { key: DayKey; items: T[] }[] {
  const today = startOfDay(now);
  const back = new Date(now);
  back.setDate(back.getDate() - 1);
  const yesterday = startOfDay(back.getTime());
  const buckets: Record<DayKey, T[]> = { today: [], yesterday: [], earlier: [] };
  for (const it of items) {
    const key: DayKey = it.at >= today ? 'today' : it.at >= yesterday ? 'yesterday' : 'earlier';
    buckets[key].push(it);
  }
  return (['today', 'yesterday', 'earlier'] as const)
    .filter((key) => buckets[key].length > 0)
    .map((key) => ({ key, items: buckets[key] }));
}

/** Unread entries first, then read ones; each side keeps its order. Returns a new array. */
export function sortUnreadFirst<T extends { read: boolean }>(items: readonly T[]): T[] {
  return [...items.filter((i) => !i.read), ...items.filter((i) => i.read)];
}

/** "5 minutes ago" / "il y a 5 minutes" through Intl. */
export function relativeTime(at: number, now: number, lang: Lang): string {
  const s = Math.round((at - now) / 1000);
  if (Math.abs(s) < 45) return msg('Feedback.Bell.Time.JustNow', lang);
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [u, sec] of units) if (Math.abs(s) >= sec) return rtf.format(Math.round(s / sec), u);
  return rtf.format(s, 'second');
}
