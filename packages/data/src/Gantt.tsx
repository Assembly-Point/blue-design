/**
 * Gantt.tsx: a timeline chart that shows tasks as bars, with their progress, for planning work.
 *
 * Context: a view of @blue-design/data for projects and schedules. Like the other views it takes plain
 * data from the app and reports selections back, so it never owns the records.
 * What it implements: Gantt draws one row per task, a bar from its start to its end, filled to its
 * progress. A ruler row on top shows an ISO date every 7 days, and a line marks today when today is
 * inside the range, with a faint column behind it. The day width is continuous: ctrl plus wheel or a
 * pinch zooms around the pointer or the fingers, the zoom buttons step it, and Fit shows the whole
 * range. The presets (day, week, month) jump to a fixed width, and ctrl plus wheel steps through
 * them. The level lives in the URL as ?zoom=. Dragging empty space (or the middle button) pans the
 * chart; bars and buttons keep their own clicks. The positions and zoom maths come from
 * gantt-model.ts, so they are tested apart from the drawing. Labels are passed in, so the
 * component follows the app's language.
 * Bars can be dragged to move them, or by their first or last edge to resize, snapping to whole
 * days. The keyboard does the same: arrows move a focused bar, Shift plus arrows resize it. The
 * change is reported through onChangeTask on drop (or on each key press), never on every pointer
 * move, so the app saves once per edit. Each bar is a button: a click or Enter selects the task
 * through onSelectTask, and a tooltip shows its title, dates and progress on hover or focus.
 * Up and Down move the focus to the same part (title or bar) of the row above or below. The ruler
 * and the occupancy strip are pinned to the top of the chart, which scrolls vertically past 70vh.
 * Gotcha: with no tasks it shows the empty label instead of an empty chart. Zoom steps are
 * discrete, not animated.
 */
import {
  CalendarDays,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  type LucideIcon,
  Maximize2,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isoDate } from './board-model';
import { useDataT } from './catalog';
import { GanttFilters } from './GanttFilters';
import { keepRowOrder, sortLiveRows, windowLiveRows } from './gantt-live';
import {
  anchoredScrollLeft,
  type BarEdge,
  clampDayPx,
  fitDayPx,
  GANTT_MAX_DAY_PX,
  GANTT_ZOOMS,
  type GanttTask,
  type GanttZoom,
  ganttBars,
  ganttDayIso,
  ganttRange,
  ganttTicks,
  moveBar,
  occupancy,
  parseGanttZoom,
  pxPerDay,
  resizeBar,
  segmentLegend,
  thirdScrollLeft,
  todayIndex,
  zoomForPx,
} from './gantt-model';
import {
  arrangeTasks,
  filterTasks,
  formatCollapsed,
  type GanttSort,
  type GanttToneFilter,
  groupSections,
  parseCollapsed,
  parseGanttSort,
  parseGanttTone,
  sortTasks,
  toggleSection,
} from './gantt-sections';
import { rowOffsets, visibleRows } from './gantt-window';

export interface GanttLabels {
  title: string;
  empty: string;
  /** Accessible name of the stage legend under the chart. */
  legend?: string;
}

export interface GanttProps {
  tasks: GanttTask[];
  labels?: GanttLabels;
  onSelectTask?: (id: string) => void;
  /** Called once when a drag ends or a key moves a bar, with the task's new dates. */
  onChangeTask?: (task: GanttTask) => void;
  /** Draws the occupancy strip above the rows: how many tasks run on each day. Off by default. */
  showOccupancy?: boolean;
  /** Live schedule: running and waiting rows always show, and only this many finished rows (the most recent). Off when unset. */
  finishedLimit?: number;
}

/** A drag in progress: the task as it was, and as it would be if dropped now. */
interface Drag {
  id: string;
  mode: 'move' | BarEdge;
  x0: number;
  base: GanttTask;
  task: GanttTask;
}

/** A pan in progress, started on empty space or with the middle button. */
interface Pan {
  id: number;
  x: number;
  y: number;
  left: number;
  top: number;
  active: boolean;
}

const fill = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
/** Below this width a stage shows only its tinted block; its name stays in the title and the legend. */
const SEGMENT_LABEL_MIN_PX = 56;
/**
 * Stages that share a tone (or nearly, like mint and green in dark) are told apart by a stripe on
 * every second legend entry, so colour is never the only cue. Index comes from the legend order.
 */
function segmentHatch(legend: readonly { title: string }[], title: string): string | undefined {
  const index = legend.findIndex((item) => item.title === title);
  return index % 2 === 1
    ? 'repeating-linear-gradient(135deg, transparent 0 5px, hsl(0 0% 0% / 0.28) 5px 7px)'
    : undefined;
}
const ZOOM_ICON: Record<GanttZoom, LucideIcon> = {
  day: Sun,
  week: CalendarRange,
  month: CalendarDays,
};
const ZOOM_LABEL = {
  day: 'Data.Gantt.Zoom.Day',
  week: 'Data.Gantt.Zoom.Week',
  month: 'Data.Gantt.Zoom.Month',
} as const satisfies Record<GanttZoom, string>;
/** The page query string, read during render only when there is a page (server rendering has none). */
const pageSearch = () => (typeof window === 'undefined' ? '' : window.location.search);

const ROW = 36;
const LABEL_W = 180;
/** Below this width the label sits above its bar instead of in a sticky column. */
export const GANTT_NARROW_PX = 600;
/** Narrow row: the title line (20 px) above the bar track (24 px). */
const NARROW_ROW = 44;
/** Rows drawn beyond each edge of the viewport, so a fast scroll never shows blank rows. */
const ROW_OVERSCAN = 8;
/** Viewport height assumed until the scroller is measured (and in tests, where layout is absent). */
const FALLBACK_VIEW_H = 600;
/** Height of the occupancy strip above the rows. */
const OCCUPANCY_H = 40;
const NARROW_TITLE = 20;
/** Factor applied by the zoom in and zoom out buttons. */
const BUTTON_ZOOM = 1.25;

/** Which edges of the timeline still hide columns, for the fade cue. */
interface Cue {
  start: boolean;
  end: boolean;
}

function readCue(el: HTMLElement): Cue {
  return {
    start: el.scrollLeft > 1,
    end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
  };
}

function sameCue(a: Cue, b: Cue): boolean {
  return a.start === b.start && a.end === b.end;
}

/** Writes the zoom level into the URL without a navigation, so a link restores the view. */
function writeZoomToUrl(zoom: GanttZoom): void {
  const url = new URL(window.location.href);
  url.searchParams.set('zoom', zoom);
  window.history.replaceState(window.history.state, '', url);
}

/** Writes one view option into the URL (or removes it when empty), so a link restores the view. */
function writeParamToUrl(key: string, value: string): void {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  window.history.replaceState(window.history.state, '', url);
}

/** A row of the chart: a section header, or a task bar with its depth. */
type ChartRow =
  | { kind: 'section'; name: string; count: number; open: boolean }
  | { kind: 'task'; task: GanttTask; depth: number };

/** Edge fade that tells the reader more of the timeline is hidden on that side. */
function Fade({ side }: { side: 'start' | 'end' }) {
  const toward = side === 'end' ? 'to left' : 'to right';
  return (
    <div
      aria-hidden="true"
      data-cue={side}
      className={`pointer-events-none absolute inset-y-0 z-20 w-8 ${side === 'end' ? 'end-0' : 'start-0'}`}
      style={{ background: `linear-gradient(${toward}, var(--ap-surface), transparent)` }}
    />
  );
}

/** Timeline of tasks. One row per task, one column per day, horizontal scroll on phones. */
export function Gantt({
  tasks,
  labels: labelsProp,
  onSelectTask,
  onChangeTask,
  showOccupancy = false,
  finishedLimit,
}: GanttProps) {
  const t = useDataT();
  const labels = labelsProp ?? { title: t('Data.Gantt.Title'), empty: t('Data.Gantt.Empty') };
  const legendLabel = labels.legend ?? t('Data.Gantt.Segments.Legend');
  const [dayPx, setDayPx] = useState<number>(() =>
    pxPerDay(parseGanttZoom(new URLSearchParams(pageSearch()).get('zoom'))),
  );
  // Width of the scroller (label column included). Zero until measured, which reads as narrow.
  const [viewport, setViewport] = useState(0);
  const [cue, setCue] = useState<Cue>({ start: false, end: false });
  const [drag, setDrag] = useState<Drag | null>(null);
  // Scroll position and height of the scroller, for the row window. Zero height until measured.
  const [scrollTop, setScrollTop] = useState(0);
  const [viewH, setViewH] = useState(0);
  // A row that was off-screen when Up or Down asked for it: focused once it has been rendered.
  const pendingFocus = useRef<{ index: number; part: 'bar' | 'title' } | null>(null);
  const narrow = viewport < GANTT_NARROW_PX;
  const labelW = narrow ? 0 : LABEL_W;
  const visibleWidth = Math.max(0, viewport - labelW);
  // The scroller is in state too, so the listeners below attach when it mounts (it is absent with no tasks).
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const attachScroller = useCallback((el: HTMLDivElement | null) => {
    scrollRef.current = el;
    setScroller(el);
  }, []);
  const pan = useRef<Pan | null>(null);
  const pendingScroll = useRef<number | null>(null);
  const search = new URLSearchParams(pageSearch());
  const [query, setQuery] = useState(() => search.get('q') ?? '');
  const [sort, setSort] = useState<GanttSort>(() => parseGanttSort(search.get('sort')));
  const [tone, setTone] = useState<GanttToneFilter>(() => parseGanttTone(search.get('tone')));
  const [collapsed, setCollapsed] = useState<string[]>(() =>
    parseCollapsed(search.get('collapsed')),
  );
  useEffect(() => writeParamToUrl('collapsed', formatCollapsed(collapsed)), [collapsed]);
  const shown = useMemo(
    () => (drag ? tasks.map((task) => (task.id === drag.id ? drag.task : task)) : tasks),
    [tasks, drag],
  );
  // Live mode freezes the row order per filter and task list, so a row that starts or ends stays put.
  const [finishedExtra, setFinishedExtra] = useState(0);
  const liveOrder = useRef<{ key: string; ids: string[] }>({ key: '', ids: [] });
  const todayIso = isoDate(new Date());
  const listKey = [query, tone, sort, tasks.map((task) => task.id).join('\u0001')].join('\u0000');
  const liveWindow = useMemo(() => {
    if (finishedLimit === undefined) return null;
    const prev = liveOrder.current.key === listKey ? liveOrder.current.ids : [];
    const ordered = keepRowOrder(
      prev,
      sortLiveRows(filterTasks(shown, query, tone), todayIso, sort),
    );
    liveOrder.current = { key: listKey, ids: ordered.map((task) => task.id) };
    return windowLiveRows(ordered, todayIso, finishedLimit + finishedExtra);
  }, [shown, query, tone, sort, listKey, finishedLimit, finishedExtra, todayIso]);
  const visible = useMemo(
    () => liveWindow?.rows ?? sortTasks(filterTasks(shown, query, tone), sort),
    [liveWindow, shown, query, tone, sort],
  );
  const hiddenFinished = liveWindow?.hidden ?? 0;
  const range = useMemo(() => ganttRange(visible), [visible]);
  const filterRow =
    tasks.length > 0 ? (
      <GanttFilters
        query={query}
        onQuery={(value) => {
          setQuery(value);
          writeParamToUrl('q', value);
        }}
        sort={sort}
        onSort={(value) => {
          setSort(value);
          writeParamToUrl('sort', value === 'start' ? '' : value);
        }}
        tone={tone}
        onTone={(value) => {
          setTone(value);
          writeParamToUrl('tone', value === 'all' ? '' : value);
        }}
      />
    ) : null;
  const days = range?.days ?? 0;
  const fit = fitDayPx(visibleWidth, days);
  const dayWidth = clampDayPx(dayPx, fit);
  const zoom = zoomForPx(dayWidth);
  // Event handlers attached once read the latest values from here.
  const live = useRef({ dayWidth, fit, days, labelW });
  live.current = { dayWidth, fit, days, labelW };
  const bars = useMemo(() => (range ? ganttBars(visible, range.start) : []), [visible, range]);
  const barById = useMemo(() => new Map(bars.map((bar) => [bar.id, bar])), [bars]);
  // Headers only appear when at least one task has a section; then each section can fold.
  const headers = visible.some((task) => task.section);
  const rows = useMemo<ChartRow[]>(() => {
    const out: ChartRow[] = [];
    for (const section of groupSections(visible)) {
      const open = !headers || !collapsed.includes(section.name);
      if (headers) {
        out.push({ kind: 'section', name: section.name, count: section.tasks.length, open });
      }
      if (!open) continue;
      for (const row of arrangeTasks(section.tasks)) {
        out.push({ kind: 'task', task: row.task, depth: row.depth });
      }
    }
    return out;
  }, [visible, collapsed, headers]);
  const toggleGroup = (name: string) => setCollapsed((list) => toggleSection(list, name));
  const counts = useMemo(
    () => (showOccupancy && range ? occupancy(bars, range.days) : []),
    [showOccupancy, bars, range],
  );
  const peak = counts.reduce((max, n) => Math.max(max, n), 0);
  const peakIndex = counts.indexOf(peak);
  // Row window: only the rows near the viewport are drawn; the rest is spacer height. Rows have a
  // fixed height, so their tops come from a prefix sum. The ruler (and occupancy strip) sit above them.
  const headerH = ROW + (peak > 0 ? OCCUPANCY_H : 0);
  const rowHeights = rows.map((row) => (row.kind === 'task' && narrow ? NARROW_ROW : ROW));
  const offsets = rowOffsets(rowHeights);
  const span = visibleRows(
    offsets,
    scrollTop - headerH,
    viewH > 0 ? viewH : FALLBACK_VIEW_H,
    ROW_OVERSCAN,
  );
  // Keep labels at least 100 px apart: weekly ticks at month zoom would collide.
  const tickStep = dayWidth * 7 < 100 ? 28 : 7;
  const ticks = useMemo(
    () => (range ? ganttTicks(range, dayWidth, tickStep) : []),
    [range, dayWidth, tickStep],
  );
  const today = range ? todayIndex(range, new Date()) : -1;

  // Zooms to `next` (clamped), keeping the day under `anchorX` in place once the DOM has grown.
  // It reads only refs and state setters, so it is stable and safe to use in the listeners.
  const zoomTo = useCallback((next: number, anchorX: number) => {
    const { dayWidth: from, fit: minimum, days: count, labelW: label } = live.current;
    const target = clampDayPx(next, minimum);
    const el = scrollRef.current;
    if (el && from > 0 && count > 0) {
      pendingScroll.current = anchoredScrollLeft(el.scrollLeft, anchorX, label, from, target);
    }
    setDayPx(target);
    writeZoomToUrl(zoomForPx(target));
  }, []);

  // The middle of the visible chart, the anchor for buttons and presets.
  const centre = () => (scrollRef.current?.clientWidth ?? 0) / 2;

  const zoomToPreset = (level: GanttZoom) => zoomTo(pxPerDay(level), centre());

  // Once the wider or narrower columns are in the DOM, restore the scroll that keeps the anchor fixed.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && pendingScroll.current !== null) {
      el.scrollLeft = pendingScroll.current;
      pendingScroll.current = null;
    }
    // Zoom, filters and collapsed sections change the content width without a scroll or resize
    // on the scroller, so the fade is re-read after every commit (no-op when unchanged).
    if (el) {
      const next = readCue(el);
      setCue((prev) => (sameCue(prev, next) ? prev : next));
    }
  });

  // Opens the timeline on today, a third from the left, until the reader scrolls or pans it.
  // Any zoom or resize re-applies that opening position while the reader has not moved it.
  const touched = useRef(false);
  useEffect(() => {
    const el = scroller;
    if (!el) return;
    const mark = () => {
      touched.current = true;
    };
    el.addEventListener('wheel', mark, { passive: true });
    el.addEventListener('pointerdown', mark);
    el.addEventListener('keydown', mark);
    return () => {
      el.removeEventListener('wheel', mark);
      el.removeEventListener('pointerdown', mark);
      el.removeEventListener('keydown', mark);
    };
  }, [scroller]);
  useLayoutEffect(() => {
    const el = scroller;
    if (!el || touched.current || today < 0 || dayWidth <= 0) return;
    el.scrollLeft = thirdScrollLeft(labelW + today * dayWidth, el.clientWidth, el.scrollWidth);
  }, [scroller, dayWidth, today, labelW]);

  // The fit width follows the window and the chart's own size.
  useEffect(() => {
    if (!scroller) return;
    const measure = () => {
      setViewport(scroller.clientWidth);
      setViewH(scroller.clientHeight);
      setScrollTop(scroller.scrollTop);
      setCue(readCue(scroller));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [scroller]);

  // Ctrl plus wheel zooms around the pointer, one preset per step. A plain wheel is never taken
  // over: it scrolls the rows (when they overflow) or the page, so it cannot trap the page scroll.
  // Attached natively so preventDefault works.
  useEffect(() => {
    const el = scroller;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey || e.deltaY === 0) return;
      e.preventDefault();
      const anchorX = e.clientX - el.getBoundingClientRect().left;
      const i = GANTT_ZOOMS.indexOf(zoomForPx(live.current.dayWidth));
      // Wheel up zooms in, which means a more detailed level (lower index).
      const j = Math.min(GANTT_ZOOMS.length - 1, Math.max(0, i + (e.deltaY < 0 ? -1 : 1)));
      const next = GANTT_ZOOMS[j];
      if (next && j !== i) zoomTo(pxPerDay(next), anchorX);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    // Two fingers zoom around their midpoint; one finger keeps the browser's own scrolling.
    let pinch: { distance: number; width: number } | null = null;
    const spread = (a: Touch, b: Touch) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const onTouchStart = (e: TouchEvent) => {
      const [a, b] = Array.from(e.touches);
      pinch = a && b ? { distance: spread(a, b), width: live.current.dayWidth } : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const [a, b] = Array.from(e.touches);
      if (!pinch?.distance || !a || !b) return;
      e.preventDefault();
      const middle = (a.clientX + b.clientX) / 2;
      zoomTo(
        (pinch.width * spread(a, b)) / pinch.distance,
        middle - el.getBoundingClientRect().left,
      );
    };
    const onTouchEnd = () => {
      pinch = null;
    };
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
    };
  }, [scroller, zoomTo]);

  // Once the requested off-screen row has rendered, focus it.
  useEffect(() => {
    const want = pendingFocus.current;
    const scroller = scrollRef.current;
    if (!want || !scroller) return;
    const row = scroller.querySelector(`[data-gantt-index="${want.index}"]`);
    if (!row) return;
    pendingFocus.current = null;
    focusRow(row, want.part);
  });

  if (!range) {
    return (
      <div className="flex flex-col gap-2 text-fg">
        {filterRow}
        <p className="text-sm text-mute">{labels.empty}</p>
      </div>
    );
  }
  const width = range.days * dayWidth;
  const barDates = (id: string) => {
    const task = visible.find((item) => item.id === id);
    return task ? `${task.start} / ${task.end ?? task.start}` : '';
  };
  const legend = segmentLegend(bars);
  const barLabel = (bar: { id: string; title: string; progress: number }) =>
    `${bar.title}, ${barDates(bar.id)}, ${Math.round(bar.progress * 100)}%`;
  const atMax = dayWidth >= GANTT_MAX_DAY_PX;
  const atFit = dayWidth <= fit;

  const startDrag = (e: ReactPointerEvent<HTMLElement>, id: string, mode: Drag['mode']) => {
    const base = tasks.find((task) => task.id === id);
    if (!base || !onChangeTask) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, mode, x0: e.clientX, base, task: base });
  };

  const moveDrag = (e: ReactPointerEvent<HTMLElement>) => {
    if (!drag) return;
    const days = Math.round((e.clientX - drag.x0) / dayWidth);
    const task =
      drag.mode === 'move' ? moveBar(drag.base, days) : resizeBar(drag.base, drag.mode, days);
    if (task !== drag.task) setDrag({ ...drag, task });
  };

  const endDrag = () => {
    if (!drag) return;
    if (drag.task !== drag.base) onChangeTask?.(drag.task);
    setDrag(null);
  };

  // Middle button always pans. The left button pans only from empty space, so bars and buttons keep their clicks.
  const onPanStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const middle = e.button === 1;
    const target = e.target as Element;
    if (!middle && (e.button !== 0 || target.closest('button, [role="button"], a'))) return;
    if (middle) e.preventDefault();
    const el = e.currentTarget;
    pan.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: el.scrollLeft,
      top: el.scrollTop,
      active: false,
    };
  };

  const onPanMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const current = pan.current;
    if (!current || e.pointerId !== current.id) return;
    const dx = e.clientX - current.x;
    const dy = e.clientY - current.y;
    if (!current.active) {
      if (Math.abs(dx) + Math.abs(dy) <= 4) return;
      current.active = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Capture is best effort: the pan still follows the pointer while it stays over the chart.
      }
    }
    e.currentTarget.scrollLeft = current.left - dx;
    e.currentTarget.scrollTop = current.top - dy;
  };

  const onPanEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pan.current || e.pointerId !== pan.current.id) return;
    pan.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Up and Down move the focus to the same part of the neighbouring row: a section header, a
  // title or a bar. Rows are tagged data-gantt-row, parts data-gantt-part.
  // Rows outside the window are not in the DOM: the focus scrolls to them, then lands once they render.
  const focusRow = (row: Element, part: 'bar' | 'title') => {
    const target =
      row instanceof HTMLButtonElement
        ? row
        : row.querySelector<HTMLElement>(`[data-gantt-part="${part}"]`);
    target?.focus();
  };
  const moveRowFocus = (from: HTMLElement, delta: number) => {
    const scroller = scrollRef.current;
    const current = from.closest<HTMLElement>('[data-gantt-row]');
    const index = Number(current?.dataset.ganttIndex);
    if (!scroller || !current || Number.isNaN(index)) return;
    const next = index + delta;
    if (next < 0 || next >= rows.length) return;
    const part = from.dataset.ganttPart === 'bar' ? 'bar' : 'title';
    const rendered = scroller.querySelector(`[data-gantt-index="${next}"]`);
    if (rendered) {
      focusRow(rendered, part);
      return;
    }
    // Scroll so the row sits under the sticky ruler, inside the viewport, then focus it after the render.
    const height = viewH > 0 ? viewH : FALLBACK_VIEW_H;
    const top = offsets[next] ?? 0;
    const bottom = top + (rowHeights[next] ?? ROW);
    let to = scrollTop;
    if (top < scrollTop) to = top;
    else if (bottom > scrollTop + height - headerH) to = bottom - height + headerH;
    pendingFocus.current = { index: next, part };
    scroller.scrollTop = to;
    setScrollTop(to);
  };

  const onRowArrow = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return false;
    e.preventDefault();
    moveRowFocus(e.currentTarget, e.key === 'ArrowDown' ? 1 : -1);
    return true;
  };

  // Left collapses an open section, Right expands a closed one. Enter and Space come from the button.
  const onSectionKey = (e: KeyboardEvent<HTMLElement>, row: { name: string; open: boolean }) => {
    if (onRowArrow(e)) return;
    if ((e.key === 'ArrowLeft' && row.open) || (e.key === 'ArrowRight' && !row.open)) {
      e.preventDefault();
      toggleGroup(row.name);
    }
  };

  const onBarKey = (e: KeyboardEvent<HTMLElement>, id: string) => {
    if (onRowArrow(e)) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const base = tasks.find((task) => task.id === id);
    if (!base || !onChangeTask) return;
    const days = e.key === 'ArrowRight' ? 1 : -1;
    const task = e.shiftKey ? resizeBar(base, 'end', days) : moveBar(base, days);
    e.preventDefault();
    if (task !== base) onChangeTask(task);
  };

  const zoomButton = (label: string, Icon: LucideIcon, onClick: () => void, disabled: boolean) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex items-center rounded-blue-design border border-line p-1 text-mute hover:text-fg disabled:opacity-40 hover:bg-ap-hover active:bg-ap-press disabled:hover:bg-transparent"
    >
      <Icon className="size-4" aria-hidden="true" />
    </button>
  );

  return (
    <section aria-label={labels.title} className="flex flex-col gap-2 text-fg">
      {filterRow}
      <div className="flex flex-wrap items-center gap-1 self-end">
        {zoomButton(
          t('Data.Gantt.Zoom.Out'),
          ZoomOut,
          () => zoomTo(dayWidth / BUTTON_ZOOM, centre()),
          atFit,
        )}
        {zoomButton(
          t('Data.Gantt.Zoom.In'),
          ZoomIn,
          () => zoomTo(dayWidth * BUTTON_ZOOM, centre()),
          atMax,
        )}
        {zoomButton(t('Data.Gantt.Zoom.Fit'), Maximize2, () => zoomTo(fit, 0), fit === 0 || atFit)}
        <div role="group" aria-label={t('Data.Gantt.Zoom.Label')} className="flex gap-1">
          {GANTT_ZOOMS.map((level) => {
            const Icon = ZOOM_ICON[level];
            const active = level === zoom;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                onClick={() => zoomToPreset(level)}
                className={`flex items-center gap-1 rounded-blue-design border border-line px-2 py-1 text-xs ${
                  active
                    ? 'bg-acc/20 text-fg'
                    : 'text-mute hover:text-fg hover:bg-ap-hover active:bg-ap-press'
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {t(ZOOM_LABEL[level])}
              </button>
            );
          })}
        </div>
      </div>
      <div className="relative">
        <div
          ref={attachScroller}
          data-gantt-scroller=""
          role="grid"
          aria-label={labels.title}
          aria-rowcount={rows.length}
          onScroll={(e) => {
            setCue(readCue(e.currentTarget));
            setScrollTop(e.currentTarget.scrollTop);
          }}
          onPointerDown={onPanStart}
          onPointerMove={onPanMove}
          onPointerUp={onPanEnd}
          onPointerCancel={onPanEnd}
          onMouseDown={(e) => {
            // Stops the Windows auto-scroll cursor from appearing on a middle click.
            if (e.button === 1) e.preventDefault();
          }}
          className="max-h-[70vh] overflow-x-auto overflow-y-auto rounded-blue-design border border-line bg-panel"
        >
          <div className="relative" style={{ width: labelW + width, minWidth: '100%' }}>
            {/* The ruler and the occupancy strip stay pinned to the top while the rows scroll. */}
            <div className="sticky top-0 z-30 bg-panel">
              <div className="flex border-b border-line" style={{ height: ROW }} aria-hidden="true">
                {narrow ? null : (
                  <div
                    className="sticky left-0 z-10 h-full shrink-0 bg-panel"
                    style={{ width: LABEL_W }}
                  />
                )}
                <div className="relative h-full text-xs text-mute" style={{ width }}>
                  {ticks.map((tick) => (
                    <span
                      key={tick.label}
                      className="absolute top-1/2 -translate-y-1/2 whitespace-nowrap border-s border-line ps-1"
                      style={{ left: tick.offset }}
                    >
                      {tick.label}
                    </span>
                  ))}
                </div>
              </div>
              {peak > 0 && range ? (
                <div className="flex border-b border-line" style={{ height: OCCUPANCY_H }}>
                  {narrow ? null : (
                    <div
                      className="sticky left-0 z-10 flex h-full shrink-0 items-center bg-panel px-2 text-xs text-mute"
                      style={{ width: LABEL_W }}
                    >
                      {t('Data.Gantt.Occupancy.Label')}
                    </div>
                  )}
                  <div
                    role="img"
                    aria-label={t('Data.Gantt.Occupancy.Peak', {
                      peak,
                      date: ganttDayIso(range.start, peakIndex),
                    })}
                    className="relative h-full"
                    style={{ width }}
                  >
                    {counts.map((count, i) =>
                      count > 0 ? (
                        <div
                          // biome-ignore lint/suspicious/noArrayIndexKey: columns are fixed day positions
                          key={i}
                          title={t('Data.Gantt.Occupancy.Count', {
                            count,
                            date: ganttDayIso(range.start, i),
                          })}
                          className="absolute bottom-0 bg-acc/70 hover:bg-acc active:bg-acc/80"
                          style={{
                            left: i * dayWidth,
                            width: Math.max(1, dayWidth - 1),
                            height: `${(count / peak) * 100}%`,
                          }}
                        />
                      ) : null,
                    )}
                  </div>
                </div>
              ) : null}
            </div>
            {today > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 bg-line/40"
                style={{ left: labelW, width: today * dayWidth }}
              />
            )}
            <div aria-hidden="true" style={{ height: offsets[span.first] ?? 0 }} />
            {rows.slice(span.first, span.end).map((row, k) => {
              const index = span.first + k;
              if (row.kind === 'section') {
                return (
                  // Sticky needs room to slide: the header is as wide as the visible chart, inside a full-width row.
                  <div key={`section-${row.name}`} role="row" aria-rowindex={index + 1}>
                    <div role="gridcell" className="contents">
                      <button
                        type="button"
                        data-gantt-row=""
                        data-gantt-index={index}
                        data-gantt-part="section"
                        aria-expanded={row.open}
                        onClick={() => toggleGroup(row.name)}
                        onKeyDown={(e) => onSectionKey(e, row)}
                        className="sticky left-0 flex items-center gap-2 border-b border-line bg-panel px-2 text-start text-sm font-medium text-fg hover:bg-acc/10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-acc active:bg-acc/20"
                        style={{ height: ROW, width: viewport || '100%' }}
                      >
                        {row.open ? (
                          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">{row.name || t('Data.Gantt.Section.None')}</span>
                        <span className="shrink-0 text-xs font-normal text-mute">
                          {t('Data.Gantt.Section.Count', { count: row.count })}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              }
              const b = barById.get(row.task.id);
              if (!b) return null;
              return (
                <div
                  key={b.id}
                  role="row"
                  aria-rowindex={index + 1}
                  data-gantt-row=""
                  data-gantt-index={index}
                  className={`flex border-b border-line ${narrow ? 'flex-col' : 'items-center'}`}
                  style={{ height: narrow ? NARROW_ROW : ROW }}
                >
                  <div role="gridcell" className="contents">
                    <button
                      type="button"
                      data-gantt-part="title"
                      onClick={() => onSelectTask?.(b.id)}
                      onKeyDown={onRowArrow}
                      className={
                        narrow
                          ? 'sticky left-0 z-10 block min-h-6 shrink-0 break-words bg-panel px-2 text-start text-sm leading-5 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-acc'
                          : 'sticky left-0 z-10 flex h-full shrink-0 items-center break-words bg-panel px-2 text-start text-sm leading-tight hover:underline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-acc'
                      }
                      style={{
                        width: narrow ? viewport : LABEL_W,
                        height: narrow ? NARROW_TITLE : undefined,
                        // Inline, because the touch rule (unlayered, min-height 44 px on buttons) beats min-h-0.
                        minHeight: narrow ? 24 : undefined,
                        // Subtasks sit one step deeper than their parent.
                        paddingInlineStart: 8 + row.depth * 16,
                      }}
                    >
                      {b.title}
                    </button>
                  </div>
                  <div role="gridcell" className="contents">
                    <div
                      className={narrow ? 'relative min-h-0 flex-1' : 'relative h-full'}
                      style={{ width }}
                    >
                      <div
                        className={`group absolute ${narrow ? 'top-0' : 'top-1.5'} h-6 min-w-6`}
                        style={{ left: b.offset * dayWidth, width: b.span * dayWidth - 2 }}
                      >
                        <button
                          type="button"
                          data-gantt-part="bar"
                          aria-label={barLabel(b)}
                          aria-describedby={`gantt-tip-${b.id}`}
                          aria-keyshortcuts="ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight"
                          title={onChangeTask ? t('Data.Gantt.Keys') : undefined}
                          onClick={() => onSelectTask?.(b.id)}
                          onPointerDown={(e) => startDrag(e, b.id, 'move')}
                          onPointerMove={moveDrag}
                          onPointerUp={endDrag}
                          onPointerCancel={endDrag}
                          onKeyDown={(e) => onBarKey(e, b.id)}
                          style={{ minHeight: 0 }}
                          className={`relative block h-6 w-full overflow-hidden rounded-blue-design border-y-2 border-transparent bg-clip-padding ${fill[b.tone]} opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc ${onChangeTask ? 'cursor-grab touch-none' : ''}`}
                        >
                          {b.segments.map((seg) => {
                            const wide = seg.span * dayWidth >= SEGMENT_LABEL_MIN_PX;
                            return (
                              <div
                                key={`${seg.offset}-${seg.title}`}
                                title={seg.title}
                                className={`absolute inset-y-0 flex items-center overflow-hidden border-s border-bg/60 px-1 text-[11px] font-medium text-bg ${fill[seg.tone]}`}
                                style={{
                                  left: `${(seg.offset / b.span) * 100}%`,
                                  width: `${(seg.span / b.span) * 100}%`,
                                  backgroundImage: segmentHatch(legend, seg.title),
                                }}
                              >
                                {wide ? <span className="truncate">{seg.title}</span> : null}
                              </div>
                            );
                          })}
                          <div
                            className="absolute inset-y-0 left-0 bg-fg/30"
                            style={{ width: `${b.progress * 100}%` }}
                          />
                          {onChangeTask ? (
                            <>
                              <div
                                aria-hidden="true"
                                onPointerDown={(e) => startDrag(e, b.id, 'start')}
                                className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize"
                              />
                              <div
                                aria-hidden="true"
                                onPointerDown={(e) => startDrag(e, b.id, 'end')}
                                className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize"
                              />
                            </>
                          ) : null}
                        </button>
                        <span
                          id={`gantt-tip-${b.id}`}
                          role="tooltip"
                          className="pointer-events-none absolute start-0 top-full z-20 mt-1 hidden w-max max-w-56 rounded-blue-design border border-line bg-panel px-2 py-1 text-xs text-fg group-focus-within:block group-hover:block"
                        >
                          <span className="block font-medium">{b.title}</span>
                          <span className="block text-mute">{barDates(b.id)}</span>
                          <span className="block text-mute">{`${Math.round(b.progress * 100)}%`}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div
              aria-hidden="true"
              style={{ height: (offsets[rows.length] ?? 0) - (offsets[span.end] ?? 0) }}
            />
            {today >= 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 bg-acc/10"
                style={{ left: labelW + today * dayWidth, width: dayWidth }}
              />
            )}
            {today >= 0 && (
              <div
                aria-hidden="true"
                aria-current="date"
                title={t('Data.Gantt.Today.Label')}
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-bad"
                style={{ left: labelW + today * dayWidth }}
              />
            )}
          </div>
        </div>
        {cue.start && <Fade side="start" />}
        {cue.end && <Fade side="end" />}
      </div>
      {legend.length > 0 && (
        <ul aria-label={legendLabel} className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg">
          {legend.map((item) => (
            <li key={item.title} className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`inline-block h-3 w-3 rounded-blue-design ${fill[item.tone]}`}
                style={{ backgroundImage: segmentHatch(legend, item.title) }}
              />
              {item.title}
            </li>
          ))}
        </ul>
      )}
      {hiddenFinished > 0 && (
        <button
          type="button"
          onClick={() => setFinishedExtra((n) => n + Math.max(1, finishedLimit ?? 1))}
          className="flex min-h-11 items-center gap-2 self-start rounded-blue-design border border-line px-3 text-sm text-fg hover:text-acc hover:bg-acc/10 active:bg-acc/20"
        >
          <ChevronDown className="size-4" aria-hidden="true" />
          {t('Data.Gantt.Live.ShowMore', {
            count: Math.min(hiddenFinished, Math.max(1, finishedLimit ?? 1)),
          })}
        </button>
      )}
    </section>
  );
}
