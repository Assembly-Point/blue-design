/**
 * RoadmapFilter.tsx: search box and status filter for the /roadmap page.
 *
 * Where it lives: apps/site/src, used by Roadmap.tsx above the columns.
 * Problem: the roadmap grows, and "is X coming?" should be answered in one keystroke.
 * What it does: filters items by a case- and accent-insensitive text match on the title and source,
 * and by status. Both values are kept in the URL (?q= and ?s=), so a link restores the view.
 * Gotcha: an empty result shows a message, never a blank page. The URL is only rewritten, never reloaded.
 */
import { trackSearch } from '@blue-design/commands';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteT } from './i18n';

export type RoadmapStatusFilter = 'all' | 'doing' | 'next' | 'later' | 'done';

export interface RoadmapFilterValue {
  q: string;
  s: RoadmapStatusFilter;
}

const STATUSES: RoadmapStatusFilter[] = ['all', 'doing', 'next', 'later', 'done'];

/** Lowercases and strips accents so "eclair" finds "éclair". */
export const normalizeText = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLocaleLowerCase();

/** Reads ?q= and ?s= from a search string, falling back to an empty filter on bad values. */
export function readRoadmapFilter(search: string): RoadmapFilterValue {
  const params = new URLSearchParams(search);
  const raw = params.get('s');
  const s = STATUSES.includes(raw as RoadmapStatusFilter) ? (raw as RoadmapStatusFilter) : 'all';
  return { q: params.get('q') ?? '', s };
}

/** Keeps the items whose status matches and whose English or French title, or source, contains every query word. */
export function filterRoadmapItems<T extends { s: string; t: string; fr?: string; src?: string }>(
  items: T[],
  filter: RoadmapFilterValue,
): T[] {
  const words = normalizeText(filter.q.trim()).split(/\s+/).filter(Boolean);
  return items.filter((i) => {
    if (filter.s !== 'all' && i.s !== filter.s) return false;
    const haystack = normalizeText(`${i.t} ${i.fr ?? ''} ${i.src ?? ''}`);
    return words.every((w) => haystack.includes(w));
  });
}

function writeUrl(value: RoadmapFilterValue) {
  const params = new URLSearchParams(window.location.search);
  if (value.q) params.set('q', value.q);
  else params.delete('q');
  if (value.s !== 'all') params.set('s', value.s);
  else params.delete('s');
  const query = params.toString();
  window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
}

export function RoadmapFilter({
  value,
  onChange,
  labels,
}: {
  value: RoadmapFilterValue;
  onChange: (next: RoadmapFilterValue) => void;
  labels: Record<RoadmapStatusFilter, string>;
}) {
  const t = useSiteT();
  const [local, setLocal] = useState(value);
  // What people look for on the roadmap, for the analytics dashboard.
  useEffect(() => {
    trackSearch(local.q);
  }, [local.q]);
  const update = (next: RoadmapFilterValue) => {
    setLocal(next);
    writeUrl(next);
    onChange(next);
  };

  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <label className="relative min-w-[12rem] flex-1">
        <span className="sr-only">{t('Site.Roadmap.Filter.Search.Label')}</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-mute"
          aria-hidden
        />
        <input
          type="search"
          value={local.q}
          placeholder={t('Site.Roadmap.Filter.Placeholder')}
          onChange={(e) => update({ ...local, q: e.target.value })}
          className="min-h-10 w-full rounded-md border border-line bg-panel py-2 pr-3 pl-9 text-sm"
        />
      </label>
      <label className="flex items-center gap-2 text-sm text-mute">
        {t('Site.Roadmap.Filter.Status.Label')}
        <select
          value={local.s}
          onChange={(e) => update({ ...local, s: e.target.value as RoadmapStatusFilter })}
          className="min-h-10 rounded-md border border-line bg-panel px-2 text-sm text-fg"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {labels[s]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
