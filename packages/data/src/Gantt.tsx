/**
 * Gantt.tsx: a timeline chart that shows tasks as bars, with their progress, for planning work.
 *
 * Context: a view of @apds/data for projects and schedules. Like the other views it takes plain
 * data from the app and reports selections back, so it never owns the records.
 * What it implements: Gantt draws one row per task, a bar from its start to its end, filled to its
 * progress. A ruler row on top shows an ISO date every 7 days, and a line marks today when today is
 * inside the range, with a faint column behind it. Zoom (day, week, month) is chosen with a
 * segmented control or ctrl plus wheel, and lives in the URL as ?zoom=. The positions come from
 * gantt-model.ts, so the geometry is tested apart from the drawing. Labels are passed in, so the
 * component follows the app's language.
 * Bars can be dragged to move them, or by their first or last edge to resize, snapping to whole
 * days. The keyboard does the same: arrows move a focused bar, Shift plus arrows resize it. The
 * change is reported through onChangeTask on drop (or on each key press), never on every pointer
 * move, so the app saves once per edit. Each bar is a button: a click or Enter selects the task
 * through onSelectTask, and a tooltip shows its title, dates and progress on hover or focus.
 * Gotcha: with no tasks it shows the empty label instead of an empty chart. Zoom steps are
 * discrete, not animated.
 */
import { CalendarDays, CalendarRange, type LucideIcon, Sun } from 'lucide-react';
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDataT } from './catalog';
import {
  type BarEdge,
  GANTT_ZOOMS,
  type GanttTask,
  type GanttZoom,
  ganttBars,
  ganttRange,
  ganttTicks,
  moveBar,
  parseGanttZoom,
  pxPerDay,
  resizeBar,
  todayIndex,
} from './gantt-model';

export interface GanttLabels {
  title: string;
  empty: string;
}

export interface GanttProps {
  tasks: GanttTask[];
  labels?: GanttLabels;
  onSelectTask?: (id: string) => void;
  /** Called once when a drag ends or a key moves a bar, with the task's new dates. */
  onChangeTask?: (task: GanttTask) => void;
}

/** A drag in progress: the task as it was, and as it would be if dropped now. */
interface Drag {
  id: string;
  mode: 'move' | BarEdge;
  x0: number;
  base: GanttTask;
  task: GanttTask;
}

const fill = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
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
const ROW = 36;
const LABEL_W = 180;

/** Writes the zoom level into the URL without a navigation, so a link restores the view. */
function writeZoomToUrl(zoom: GanttZoom): void {
  const url = new URL(window.location.href);
  url.searchParams.set('zoom', zoom);
  window.history.replaceState(window.history.state, '', url);
}

/** Timeline of tasks. One row per task, one column per day, horizontal scroll on phones. */
export function Gantt({ tasks, labels: labelsProp, onSelectTask, onChangeTask }: GanttProps) {
  const t = useDataT();
  const labels = labelsProp ?? { title: t('Data.Gantt.Title'), empty: t('Data.Gantt.Empty') };
  const [zoom, setZoomState] = useState<GanttZoom>(() =>
    parseGanttZoom(new URLSearchParams(window.location.search).get('zoom')),
  );
  const [drag, setDrag] = useState<Drag | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const dayWidth = pxPerDay(zoom);
  const shown = useMemo(
    () => (drag ? tasks.map((task) => (task.id === drag.id ? drag.task : task)) : tasks),
    [tasks, drag],
  );
  const range = useMemo(() => ganttRange(shown), [shown]);
  const bars = useMemo(() => (range ? ganttBars(shown, range.start) : []), [shown, range]);
  // Keep labels at least 100 px apart: weekly ticks at month zoom would collide.
  const tickStep = dayWidth * 7 < 100 ? 28 : 7;
  const ticks = useMemo(
    () => (range ? ganttTicks(range, dayWidth, tickStep) : []),
    [range, dayWidth, tickStep],
  );
  const today = range ? todayIndex(range, new Date()) : -1;

  const setZoom = (next: GanttZoom) => {
    setZoomState(next);
    writeZoomToUrl(next);
  };

  // Ctrl plus wheel steps the zoom. Attached natively so preventDefault stops the page zooming.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey || e.deltaY === 0) return;
      e.preventDefault();
      const i = GANTT_ZOOMS.indexOf(zoom);
      // Wheel up zooms in, which means a more detailed level (lower index).
      const j = Math.min(GANTT_ZOOMS.length - 1, Math.max(0, i + (e.deltaY < 0 ? -1 : 1)));
      const next = GANTT_ZOOMS[j];
      if (next && j !== i) setZoom(next);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  });

  if (!range) {
    return <p className="text-sm text-muted">{labels.empty}</p>;
  }
  const width = range.days * dayWidth;
  const barDates = (id: string) => {
    const task = shown.find((item) => item.id === id);
    return task ? `${task.start} / ${task.end ?? task.start}` : '';
  };
  const barLabel = (bar: { id: string; title: string; progress: number }) =>
    `${bar.title}, ${barDates(bar.id)}, ${Math.round(bar.progress * 100)}%`;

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

  const onBarKey = (e: KeyboardEvent<HTMLElement>, id: string) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const base = tasks.find((task) => task.id === id);
    if (!base || !onChangeTask) return;
    const days = e.key === 'ArrowRight' ? 1 : -1;
    const task = e.shiftKey ? resizeBar(base, 'end', days) : moveBar(base, days);
    e.preventDefault();
    if (task !== base) onChangeTask(task);
  };

  return (
    <section aria-label={labels.title} className="flex flex-col gap-2 text-fg">
      <div role="group" aria-label={t('Data.Gantt.Zoom.Label')} className="flex gap-1 self-end">
        {GANTT_ZOOMS.map((level) => {
          const Icon = ZOOM_ICON[level];
          const active = level === zoom;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={active}
              onClick={() => setZoom(level)}
              className={`flex items-center gap-1 rounded-apds border border-line px-2 py-1 text-xs ${
                active ? 'bg-acc/20 text-fg' : 'text-muted hover:text-fg'
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {t(ZOOM_LABEL[level])}
            </button>
          );
        })}
      </div>
      <div ref={scrollRef} className="overflow-x-auto rounded-apds border border-line bg-panel">
        <div className="relative" style={{ width: LABEL_W + width, minWidth: '100%' }}>
          <div className="flex border-b border-line" style={{ height: ROW }} aria-hidden="true">
            <div
              className="sticky left-0 z-10 h-full shrink-0 bg-panel"
              style={{ width: LABEL_W }}
            />
            <div className="relative h-full text-xs text-muted" style={{ width }}>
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
          {bars.map((b) => (
            <div
              key={b.id}
              className="flex items-center border-b border-line"
              style={{ height: ROW }}
            >
              <button
                type="button"
                onClick={() => onSelectTask?.(b.id)}
                className="sticky left-0 z-10 flex h-full shrink-0 items-center truncate bg-panel px-2 text-start text-sm hover:underline"
                style={{ width: LABEL_W }}
              >
                {b.title}
              </button>
              <div className="relative h-full" style={{ width }}>
                <div
                  className="group absolute top-2 h-5"
                  style={{ left: b.offset * dayWidth, width: b.span * dayWidth - 2 }}
                >
                  <button
                    type="button"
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
                    className={`block h-full w-full overflow-hidden rounded-apds ${fill[b.tone]} opacity-80 ${onChangeTask ? 'cursor-grab touch-none' : ''}`}
                  >
                    <div className="h-full bg-fg/30" style={{ width: `${b.progress * 100}%` }} />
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
                    className="pointer-events-none absolute start-0 top-full z-20 mt-1 hidden w-max max-w-56 rounded-apds border border-line bg-panel px-2 py-1 text-xs text-fg group-focus-within:block group-hover:block"
                  >
                    <span className="block font-medium">{b.title}</span>
                    <span className="block text-muted">{barDates(b.id)}</span>
                    <span className="block text-muted">{`${Math.round(b.progress * 100)}%`}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
          {today >= 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 bg-acc/10"
              style={{ left: LABEL_W + today * dayWidth, width: dayWidth }}
            />
          )}
          {today >= 0 && (
            <div
              role="img"
              aria-label={t('Data.Gantt.Today.Label')}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-bad"
              style={{ left: LABEL_W + today * dayWidth }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
