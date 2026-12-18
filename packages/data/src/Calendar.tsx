/**
 * Calendar.tsx: a month or week calendar that shows dated items from the app.
 *
 * Context: @blue-design/data is the package of data views for Blue Design apps (tables, kanban, gantt, mind map,
 * tree, inspector). This calendar is the dated view: the same BoardItem list that drives the
 * kanban can be shown by day here. Apps pass the items in; the calendar does not store anything.
 * What it implements: Calendar switches between a month grid and a week strip, moves backwards and
 * forwards, and opens on `initial` (or today). Each item is a coloured dot on its day, and
 * onSelectItem reports the id of the item the user picks. The grid maths is in board-model.ts.
 * Gotcha: dates are plain ISO strings (YYYY-MM-DD) and the weeks start on weekStart (Monday by
 * default), so timezone shifts cannot move an item to another day.
 */
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, CircleDot } from 'lucide-react';
import { useState } from 'react';
import { addDays, type BoardItem, isoDate, itemsByDay, monthGrid, weekDays } from './board-model';
import { useDataT } from './catalog';
import { IconButton } from './table-parts';

export interface CalendarProps {
  items: BoardItem[];
  /** ISO date to open on; defaults to today. */
  initial?: string;
  weekStart?: 0 | 1;
  locale?: string;
  onSelectItem?: (id: string) => void;
}

const dot = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');

export function Calendar({
  items,
  initial,
  weekStart = 1,
  locale = 'en',
  onSelectItem,
}: CalendarProps) {
  const t = useDataT();
  const [cursor, setCursor] = useState(() => {
    const [y, m, d] = (initial ?? isoDate(new Date())).split('-').map(Number);
    return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  });
  const [mode, setMode] = useState<'month' | 'week'>('month');
  const byDay = itemsByDay(items);
  const today = isoDate(new Date());
  const step = (dir: -1 | 1) =>
    setCursor((c) =>
      mode === 'month' ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : addDays(c, 7 * dir),
    );
  const weeks =
    mode === 'month'
      ? monthGrid(cursor.getFullYear(), cursor.getMonth(), weekStart)
      : [weekDays(cursor, weekStart)];
  const title = cursor.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const dayName = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short' });
  return (
    <section aria-label={t('Data.Calendar.Label')} className="text-fg">
      <div className="flex items-center gap-2 pb-2">
        <IconButton
          icon={<ChevronLeft className="size-4" />}
          label={t(
            mode === 'month' ? 'Data.Calendar.PrevMonth.Label' : 'Data.Calendar.PrevWeek.Label',
          )}
          onClick={() => step(-1)}
        />
        <h2 className="m-0 flex-1 text-center text-sm font-semibold capitalize" aria-live="polite">
          {title}
        </h2>
        <IconButton
          icon={<ChevronRight className="size-4" />}
          label={t(
            mode === 'month' ? 'Data.Calendar.NextMonth.Label' : 'Data.Calendar.NextWeek.Label',
          )}
          onClick={() => step(1)}
        />
        <IconButton
          icon={<CircleDot className="size-4" />}
          label={t('Data.Calendar.Today.Action')}
          onClick={() => setCursor(new Date())}
        />
        <IconButton
          icon={
            mode === 'month' ? (
              <CalendarRange className="size-4" />
            ) : (
              <CalendarDays className="size-4" />
            )
          }
          label={t(
            mode === 'month' ? 'Data.Calendar.ShowWeek.Action' : 'Data.Calendar.ShowMonth.Action',
          )}
          onClick={() => setMode(mode === 'month' ? 'week' : 'month')}
        />
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-blue-design border border-line bg-line">
        {(weeks[0] ?? []).map((d) => (
          <div
            key={d.getDay()}
            className="bg-panel py-1 text-center text-xs font-semibold text-mute"
          >
            {dayName(d)}
          </div>
        ))}
        {weeks.flat().map((d) => {
          const iso = isoDate(d);
          const list = byDay.get(iso) ?? [];
          const outside = mode === 'month' && d.getMonth() !== cursor.getMonth();
          return (
            <div
              key={iso}
              className={cx(
                'flex flex-col gap-0.5 bg-bg p-1',
                mode === 'month' ? 'min-h-16 sm:min-h-24' : 'min-h-40',
                outside && 'opacity-40',
              )}
            >
              <span
                className={cx(
                  'inline-flex size-6 items-center justify-center self-end rounded-full text-xs',
                  iso === today && 'bg-acc-solid text-acc-fg',
                )}
              >
                {d.getDate()}
              </span>
              {list.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => onSelectItem?.(it.id)}
                  className="flex cursor-pointer items-center gap-1 truncate rounded-blue-design-sm border-0 bg-fg/5 px-1 py-0.5 text-left text-[11px] text-fg hover:bg-acc/20"
                >
                  <span
                    className={cx('size-1.5 shrink-0 rounded-full', dot[it.tone ?? 'acc'])}
                    aria-hidden
                  />
                  <span className="truncate">{it.title}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
