/**
 * Gantt.tsx: a timeline chart that shows tasks as bars, with their progress, for planning work.
 *
 * Context: a view of @apds/data for projects and schedules. Like the other views it takes plain
 * data from the app and reports selections back, so it never owns the records.
 * What it implements: Gantt draws one row per task, a bar from its start to its end, filled to its
 * progress. A ruler row on top shows an ISO date every 7 days, and a line marks today when today is
 * inside the range. The positions come from gantt-model.ts, so the geometry is tested apart from
 * the drawing. Labels are passed in, so the component follows the app's language.
 * Bars can be dragged to move them, or by their first or last edge to resize, snapping to whole
 * days. The keyboard does the same: arrows move a focused bar, Shift plus arrows resize it. The
 * change is reported through onChangeTask on drop (or on each key press), never on every pointer
 * move, so the app saves once per edit.
 * Gotcha: with no tasks it shows the empty label instead of an empty chart.
 */
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useMemo,
  useState,
} from 'react';
import { useDataT } from './catalog';
import {
  type BarEdge,
  type GanttTask,
  ganttBars,
  ganttRange,
  ganttTicks,
  ganttTodayOffset,
  moveBar,
  resizeBar,
} from './gantt-model';

export interface GanttLabels {
  title: string;
  empty: string;
}

export interface GanttProps {
  tasks: GanttTask[];
  /** Pixels per day column. */
  dayWidth?: number;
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
const ROW = 36;
const LABEL_W = 180;

/** Timeline of tasks. One row per task, one column per day, horizontal scroll on phones. */
export function Gantt({
  tasks,
  dayWidth = 24,
  labels: labelsProp,
  onSelectTask,
  onChangeTask,
}: GanttProps) {
  const t = useDataT();
  const labels = labelsProp ?? { title: t('Data.Gantt.Title'), empty: t('Data.Gantt.Empty') };
  const [drag, setDrag] = useState<Drag | null>(null);
  const shown = useMemo(
    () => (drag ? tasks.map((task) => (task.id === drag.id ? drag.task : task)) : tasks),
    [tasks, drag],
  );
  const range = useMemo(() => ganttRange(shown), [shown]);
  const bars = useMemo(() => (range ? ganttBars(shown, range.start) : []), [shown, range]);
  const ticks = useMemo(() => (range ? ganttTicks(range, dayWidth) : []), [range, dayWidth]);
  const todayOffset = range ? ganttTodayOffset(range, new Date(), dayWidth) : null;
  if (!range) {
    return <p className="text-sm text-muted">{labels.empty}</p>;
  }
  const width = range.days * dayWidth;

  const startDrag = (e: ReactPointerEvent<HTMLDivElement>, id: string, mode: Drag['mode']) => {
    const base = tasks.find((task) => task.id === id);
    if (!base || !onChangeTask) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ id, mode, x0: e.clientX, base, task: base });
  };

  const moveDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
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

  const onBarKey = (e: KeyboardEvent<HTMLDivElement>, id: string) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const base = tasks.find((task) => task.id === id);
    if (!base || !onChangeTask) return;
    const days = e.key === 'ArrowRight' ? 1 : -1;
    const task = e.shiftKey ? resizeBar(base, 'end', days) : moveBar(base, days);
    e.preventDefault();
    if (task !== base) onChangeTask(task);
  };

  return (
    <section aria-label={labels.title} className="text-fg">
      <div className="overflow-x-auto rounded-apds border border-line bg-panel">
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
                  role="button"
                  tabIndex={0}
                  aria-label={`${b.title} ${Math.round(b.progress * 100)}%`}
                  aria-keyshortcuts="ArrowLeft ArrowRight Shift+ArrowLeft Shift+ArrowRight"
                  title={onChangeTask ? t('Data.Gantt.Keys') : undefined}
                  onPointerDown={(e) => startDrag(e, b.id, 'move')}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                  onKeyDown={(e) => onBarKey(e, b.id)}
                  className={`absolute top-2 h-5 overflow-hidden rounded-apds ${fill[b.tone]} opacity-80 ${onChangeTask ? 'cursor-grab touch-none' : ''}`}
                  style={{ left: b.offset * dayWidth, width: b.span * dayWidth - 2 }}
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
                </div>
              </div>
            </div>
          ))}
          {todayOffset !== null && (
            <div
              role="img"
              aria-label={t('Data.Gantt.Today.Label')}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-bad"
              style={{ left: LABEL_W + todayOffset }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
