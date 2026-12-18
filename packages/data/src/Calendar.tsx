/**
 * Calendar.tsx: a month or week calendar that shows dated items from the app.
 *
 * Context: @blue-design/data is the package of data views for Blue Design apps (tables, kanban, gantt, mind map,
 * tree, inspector). This calendar is the dated view: the same BoardItem list that drives the
 * kanban can be shown by day here. Apps pass the items in; the calendar does not store anything.
 * What it implements: Calendar switches between a month grid and a week strip, moves backwards and
 * forwards, and opens on `initial` (or today). Each item is a button on its day. Picking an item
 * (click, or Enter or Space on its day) reports its id through onSelectItem and opens a dialog
 * with its title and date. The day grid is a roving-focus grid: arrows, PageUp and PageDown, Home
 * (today) and Enter move and open, as in the reference calendar. The grid maths is in board-model.ts.
 * Gotcha: dates are plain ISO strings (YYYY-MM-DD) and the weeks start on weekStart (Monday by
 * default), so timezone shifts cannot move an item to another day.
 */
import { Button, Dialog } from '@blue-design/ui';
import { CalendarDays, CalendarRange, ChevronLeft, ChevronRight, CircleDot, X } from 'lucide-react';
import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import {
  addDays,
  type BoardItem,
  isoDate,
  itemsByDay,
  keyboardTargetDate,
  monthGrid,
  parseIso,
  weekDays,
} from './board-model';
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
const FOCUS_RING = { outline: '2px solid var(--ap-accent)', outlineOffset: '-2px' } as const;
const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');

export function Calendar({
  items,
  initial,
  weekStart = 1,
  locale = 'en',
  onSelectItem,
}: CalendarProps) {
  const t = useDataT();
  const [cursor, setCursor] = useState(() => parseIso(initial ?? isoDate(new Date())));
  const [mode, setMode] = useState<'month' | 'week'>('month');
  const [focusIso, setFocusIso] = useState<string | null>(null);
  const [opened, setOpened] = useState<BoardItem | null>(null);
  // The focus ring is drawn with the theme accent token, so it follows light, dark and skins.
  const [focusRing, setFocusRing] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  const byDay = itemsByDay(items);
  const todayDate = new Date();
  const today = isoDate(todayDate);
  const step = (dir: -1 | 1) =>
    setCursor((c) =>
      mode === 'month' ? new Date(c.getFullYear(), c.getMonth() + dir, 1) : addDays(c, 7 * dir),
    );
  const weeks =
    mode === 'month'
      ? monthGrid(cursor.getFullYear(), cursor.getMonth(), weekStart)
      : [weekDays(cursor, weekStart)];
  const visible = new Set(weeks.flat().map(isoDate));
  // The focused day is the one the user moved to, or the cursor day when that one left the view.
  const activeIso = focusIso && visible.has(focusIso) ? focusIso : isoDate(cursor);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${activeIso}"]`)?.focus();
  }, [activeIso]);

  const moveTo = (target: Date) => {
    const iso = isoDate(target);
    if (!visible.has(iso)) setCursor(target);
    setFocusIso(iso);
    moveFocus.current = true;
  };

  const openItem = (it: BoardItem) => {
    onSelectItem?.(it.id);
    setOpened(it);
  };

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>('[data-date]');
    const iso = cell?.dataset.date;
    if (!cell || !iso) return;
    if ((e.key === 'Enter' || e.key === ' ') && e.target === cell) {
      const first = byDay.get(iso)?.[0];
      if (first) {
        e.preventDefault();
        openItem(first);
      }
      return;
    }
    const target = keyboardTargetDate(parseIso(iso), e.key, mode, todayDate);
    if (!target) return;
    e.preventDefault();
    moveTo(target);
  };

  const title = cursor.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const dayName = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short' });
  const fullDate = (iso: string) =>
    parseIso(iso).toLocaleDateString(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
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
      <div
        ref={gridRef}
        role="grid"
        aria-label={t('Data.Calendar.Grid.Label')}
        onKeyDown={onGridKeyDown}
        className="grid grid-cols-7 gap-px overflow-hidden rounded-blue-design border border-line bg-line"
      >
        <div role="row" className="contents">
          {(weeks[0] ?? []).map((d) => (
            <div
              key={d.getDay()}
              role="columnheader"
              className="bg-panel py-1 text-center text-xs font-semibold text-mute"
            >
              {dayName(d)}
            </div>
          ))}
        </div>
        {weeks.map((week) => (
          <div key={isoDate(week[0] ?? cursor)} role="row" className="contents">
            {week.map((d) => {
              const iso = isoDate(d);
              const list = byDay.get(iso) ?? [];
              const outside = mode === 'month' && d.getMonth() !== cursor.getMonth();
              return (
                <div
                  key={iso}
                  role="gridcell"
                  data-date={iso}
                  tabIndex={iso === activeIso ? 0 : -1}
                  aria-label={fullDate(iso)}
                  aria-current={iso === today ? 'date' : undefined}
                  onFocus={() => setFocusRing(iso)}
                  onBlur={() => setFocusRing(null)}
                  style={focusRing === iso ? FOCUS_RING : undefined}
                  className={cx(
                    'flex flex-col gap-0.5 bg-bg p-1 outline-none',
                    mode === 'month' ? 'min-h-16 sm:min-h-24' : 'min-h-40',
                    outside && 'opacity-40',
                  )}
                >
                  <span
                    aria-hidden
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
                      tabIndex={-1}
                      onClick={() => openItem(it)}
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
        ))}
      </div>
      <Dialog
        open={opened !== null}
        onClose={() => setOpened(null)}
        title={opened?.title ?? ''}
        footer={
          <Button variant="primary" icon={<X className="size-4" />} onClick={() => setOpened(null)}>
            {t('Data.Calendar.Event.Close.Action')}
          </Button>
        }
      >
        {opened?.date ? (
          <dl className="m-0 flex flex-col gap-1 text-sm">
            <dt className="text-xs text-mute">{t('Data.Calendar.Event.Date.Label')}</dt>
            <dd className="m-0 capitalize">{fullDate(opened.date)}</dd>
          </dl>
        ) : null}
      </Dialog>
    </section>
  );
}
