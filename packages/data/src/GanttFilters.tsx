/**
 * GanttFilters.tsx: the one icon row above the Gantt chart that searches, sorts and filters tasks.
 *
 * Context: Gantt.tsx shows many tasks. This row lets the reader find one by its title, change the
 * order and narrow the view to one tone. Every control is an icon with a text label for screen
 * readers, so the row stays one line on a phone.
 * What it implements: a search field, a sort button that cycles start, end and title, and a tone
 * button that cycles all, then each tone. The values are owned by the parent, so the URL can hold them.
 */
import { ArrowUpDown, Filter, Search } from 'lucide-react';
import { useDataT } from './catalog';
import {
  GANTT_SORTS,
  GANTT_TONES,
  type GanttSort,
  type GanttToneFilter,
  nextInList,
} from './gantt-sections';

export interface GanttFiltersProps {
  query: string;
  onQuery: (query: string) => void;
  sort: GanttSort;
  onSort: (sort: GanttSort) => void;
  tone: GanttToneFilter;
  onTone: (tone: GanttToneFilter) => void;
}

const SORT_LABEL = {
  start: 'Data.Gantt.Sort.Start',
  end: 'Data.Gantt.Sort.End',
  title: 'Data.Gantt.Sort.Title',
} as const satisfies Record<GanttSort, string>;

const TONE_LABEL = {
  all: 'Data.Gantt.Tone.All',
  acc: 'Data.Gantt.Tone.Acc',
  ok: 'Data.Gantt.Tone.Ok',
  warn: 'Data.Gantt.Tone.Warn',
  bad: 'Data.Gantt.Tone.Bad',
} as const satisfies Record<GanttToneFilter, string>;

const toneDot = { all: '', acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;

const iconButton =
  'flex shrink-0 items-center rounded-blue-design border border-line p-1.5 text-mute hover:text-fg hover:bg-ap-hover active:bg-ap-press';

export function GanttFilters({ query, onQuery, sort, onSort, tone, onTone }: GanttFiltersProps) {
  const t = useDataT();
  const sortName = t(SORT_LABEL[sort]);
  const toneName = t(TONE_LABEL[tone]);
  return (
    <div className="flex items-center gap-1">
      <Search className="size-4 shrink-0 text-mute" aria-hidden="true" />
      <input
        type="search"
        aria-label={t('Data.Gantt.Filter.Search')}
        placeholder={t('Data.Gantt.Filter.Search')}
        value={query}
        onChange={(e) => onQuery(e.currentTarget.value)}
        className="min-w-0 flex-1 rounded-blue-design border border-line bg-transparent px-2 py-1 text-sm text-fg"
      />
      <button
        type="button"
        aria-label={`${t('Data.Gantt.Sort.Label')}: ${sortName}`}
        title={`${t('Data.Gantt.Sort.Label')}: ${sortName}`}
        onClick={() => onSort(nextInList(GANTT_SORTS, sort))}
        className={iconButton}
      >
        <ArrowUpDown className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`${t('Data.Gantt.Filter.Tone.Label')}: ${toneName}`}
        title={`${t('Data.Gantt.Filter.Tone.Label')}: ${toneName}`}
        onClick={() => onTone(nextInList(GANTT_TONES, tone))}
        className={iconButton}
      >
        <Filter className="size-4" aria-hidden="true" />
        {tone === 'all' ? null : (
          <span aria-hidden="true" className={`ms-1 size-2 rounded-full ${toneDot[tone]}`} />
        )}
      </button>
    </div>
  );
}
