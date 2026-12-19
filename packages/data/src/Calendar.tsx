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
 * Moving: when the app passes onMove, a chip can be dragged to another day (touch: hold it first,
 * Escape cancels), or focused and moved with Alt+Arrow (one day sideways, one week up or down). The
 * move is reported through onMove and a status strip offers Undo, which moves the chip back.
 * Gotcha: dates are plain ISO strings (YYYY-MM-DD) and the weeks start on weekStart (Monday by
 * default), so timezone shifts cannot move an item to another day.
 */
import { Button, Dialog } from '@blue-design/ui';
import {
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Undo2,
  X,
} from 'lucide-react';
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  addDays,
  type BoardItem,
  ITEM_MOVE_DAYS,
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
  /** Called with the item id and its new ISO day when the user moves it. Enables moving. */
  onMove?: (id: string, date: string) => void;
}

const dot = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
const FOCUS_RING = { outline: '2px solid var(--ap-accent)', outlineOffset: '-2px' } as const;
const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');
/** A pointer must travel this far before a mouse drag starts, so a click still opens the item. */
const DRAG_SLOP_PX = 6;
/** A touch must rest this long on a chip before it drags, so a swipe still scrolls the page. */
const LONG_PRESS_MS = 350;

interface Drag {
  id: string;
  from: string;
  pointerId: number;
  x: number;
  y: number;
  touch: boolean;
  active: boolean;
  over: string | null;
}

export function Calendar({
  items,
  initial,
  weekStart = 1,
  locale = 'en',
  onSelectItem,
  onMove,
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
  // The last move, offered back through the Undo strip until the next move or Undo.
  const [moved, setMoved] = useState<{
    id: string;
    title: string;
    from: string;
    to: string;
  } | null>(null);
  // Drag state lives in a ref (it changes on every pointer move); dragView is what gets drawn.
  const dragRef = useRef<Drag | null>(null);
  const [dragView, setDragView] = useState<{ id: string; over: string | null } | null>(null);
  const pressTimer = useRef<number | undefined>(undefined);
  // A drag ends in a click on the chip; the click must not open the item.
  const suppressClick = useRef(false);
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

  const moveItem = (id: string, to: string) => {
    const it = items.find((i) => i.id === id);
    if (!it?.date || it.date === to || !onMove) return;
    onMove(id, to);
    setMoved({ id, title: it.title, from: it.date, to });
  };
  const undoMove = () => {
    if (!moved || !onMove) return;
    onMove(moved.id, moved.from);
    setMoved(null);
  };

  const endDrag = () => {
    window.clearTimeout(pressTimer.current);
    dragRef.current = null;
    setDragView(null);
  };
  const activateDrag = () => {
    const d = dragRef.current;
    if (!d || d.active) return;
    d.active = true;
    setDragView({ id: d.id, over: d.from });
  };
  const onChipPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, it: BoardItem) => {
    if (!onMove || !it.date || e.button !== 0) return;
    const touch = e.pointerType === 'touch';
    suppressClick.current = false;
    dragRef.current = {
      id: it.id,
      from: it.date,
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      touch,
      active: false,
      over: null,
    };
    // Capture keeps the rest of the drag on this chip, even when the pointer leaves it.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer is already gone (or synthetic): the drag then ends on the chip's own events.
    }
    if (touch) pressTimer.current = window.setTimeout(activateDrag, LONG_PRESS_MS);
  };
  const onChipPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
    if (!d.active) {
      // A touch that moves before the long press is a scroll; a mouse must move a little first.
      if (d.touch) {
        if (dist > DRAG_SLOP_PX) endDrag();
        return;
      }
      if (dist < DRAG_SLOP_PX) return;
      activateDrag();
    }
    const cell = document
      .elementFromPoint?.(e.clientX, e.clientY)
      ?.closest<HTMLElement>('[data-date]');
    d.over = cell?.dataset.date ?? null;
    setDragView({ id: d.id, over: d.over });
  };
  const onChipPointerUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    endDrag();
    if (!d.active) return;
    suppressClick.current = true;
    if (d.over && d.over !== d.from) moveItem(d.id, d.over);
  };
  const cancelDrag = () => {
    if (!dragRef.current) return;
    if (dragRef.current.active) suppressClick.current = true;
    endDrag();
  };

  // Escape cancels a drag in progress; the chip stays on its day.
  const dragging = dragView !== null;
  useEffect(() => {
    if (!dragging) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') cancelDrag();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Once a touch drag is armed, the finger must not scroll the page. The chip only keeps
  // touch-action pan-y until then, so a swipe that starts on it still scrolls.
  useEffect(() => {
    if (!dragging) return;
    const onTouchMove = (e: TouchEvent) => {
      if (dragRef.current?.active && e.cancelable) e.preventDefault();
    };
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => window.removeEventListener('touchmove', onTouchMove);
  });

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cell = (e.target as HTMLElement).closest<HTMLElement>('[data-date]');
    const iso = cell?.dataset.date;
    if (!cell || !iso) return;
    const shift = ITEM_MOVE_DAYS[e.key];
    if (e.altKey && shift !== undefined && onMove) {
      // Alt+Arrow moves the chip that has focus, or the first chip of the focused day.
      const chipId = (e.target as HTMLElement).closest<HTMLElement>('[data-item-id]')?.dataset
        .itemId;
      const it = chipId ? items.find((i) => i.id === chipId) : byDay.get(iso)?.[0];
      if (!it) return;
      e.preventDefault();
      const to = isoDate(addDays(parseIso(iso), shift));
      moveItem(it.id, to);
      moveTo(parseIso(to));
      return;
    }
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
                    'flex flex-col gap-0.5 p-1 outline-none',
                    dragView?.over === iso ? 'bg-acc/20' : 'bg-bg',
                    mode === 'month' ? 'min-h-16 sm:min-h-24' : 'min-h-40',
                    // Outside-month days mute their text colour instead of fading the whole cell, so chips keep contrast.
                    outside && 'text-mute',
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
                      data-item-id={it.id}
                      onClick={() => {
                        if (suppressClick.current) {
                          suppressClick.current = false;
                          return;
                        }
                        openItem(it);
                      }}
                      onPointerDown={(e) => onChipPointerDown(e, it)}
                      onPointerMove={onChipPointerMove}
                      onPointerUp={onChipPointerUp}
                      onPointerCancel={cancelDrag}
                      style={{
                        // pan-y lets a vertical swipe on a chip scroll the page; the armed drag takes over.
                        touchAction: dragView?.id === it.id ? 'none' : 'pan-y',
                        opacity: dragView?.id === it.id ? 0.5 : undefined,
                      }}
                      title={it.title}
                      className="flex min-h-11 w-full min-w-0 cursor-pointer items-center gap-1 rounded-blue-design-sm border-0 bg-fg/5 px-1 py-0.5 text-left text-xs text-fg hover:bg-acc/20 sm:min-h-0"
                    >
                      <span
                        className={cx('size-1.5 shrink-0 rounded-full', dot[it.tone ?? 'acc'])}
                        aria-hidden
                      />
                      <span className="line-clamp-2 min-w-0 whitespace-normal wrap-anywhere">
                        {it.title}
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      {moved ? (
        <div
          role="status"
          className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-blue-design-sm border border-line bg-panel p-2 text-sm"
        >
          <span className="min-w-0 break-words">
            {t('Data.Calendar.Moved.Label', { title: moved.title, date: fullDate(moved.to) })}
          </span>
          <Button variant="secondary" icon={<Undo2 className="size-4" />} onClick={undoMove}>
            {t('Data.Calendar.Undo.Label')}
          </Button>
        </div>
      ) : null}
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
