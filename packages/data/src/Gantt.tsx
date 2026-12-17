/**
 * Gantt.tsx: a timeline chart that shows tasks as bars, with their progress, for planning work.
 *
 * Context: a view of @apds/data for projects and schedules. Like the other views it takes plain
 * data from the app and reports selections back, so it never owns the records.
 * What it implements: Gantt draws one row per task, a bar from its start to its end, filled to its
 * progress. The positions come from gantt-model.ts (ganttRange and ganttBars), so the geometry is
 * tested apart from the drawing. Labels are passed in, so the component follows the app's language.
 * Gotcha: with no tasks it shows the empty label instead of an empty chart.
 */
import { useMemo } from 'react';
import { useDataT } from './catalog';
import { type GanttTask, ganttBars, ganttRange } from './gantt-model';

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
}

const fill = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;
const ROW = 36;
const LABEL_W = 180;

/** Timeline of tasks. One row per task, one column per day, horizontal scroll on phones. */
export function Gantt({ tasks, dayWidth = 24, labels: labelsProp, onSelectTask }: GanttProps) {
  const t = useDataT();
  const labels = labelsProp ?? { title: t('Data.Gantt.Title'), empty: t('Data.Gantt.Empty') };
  const range = useMemo(() => ganttRange(tasks), [tasks]);
  const bars = useMemo(() => (range ? ganttBars(tasks, range.start) : []), [tasks, range]);
  if (!range) {
    return <p className="text-sm text-muted">{labels.empty}</p>;
  }
  const width = range.days * dayWidth;
  return (
    <section aria-label={labels.title} className="text-fg">
      <div className="overflow-x-auto rounded-apds border border-line bg-panel">
        <div className="relative" style={{ width: LABEL_W + width, minWidth: '100%' }}>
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
                  className={`absolute top-2 h-5 overflow-hidden rounded-apds ${fill[b.tone]} opacity-80`}
                  style={{ left: b.offset * dayWidth, width: b.span * dayWidth - 2 }}
                  role="img"
                  aria-label={`${b.title} ${Math.round(b.progress * 100)}%`}
                >
                  <div className="h-full bg-fg/30" style={{ width: `${b.progress * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
