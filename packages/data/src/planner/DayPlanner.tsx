/**
 * DayPlanner.tsx: a one-day clock timeline where tasks are blocks you drag, resize and add.
 *
 * Context: Blue List's "Aujourd'hui" planner. The app owns the data and passes blocks in; every change comes
 * back through a callback (controlled component). Rules live in planner-model.ts, the gesture in use-planner-drag.ts.
 * What it shows: hours on the left, one block per task. Fixed blocks are solid (3px accent bar, 16 percent tint),
 * flow blocks are dashed (where the task would land if you started now). A red line marks now.
 * How you use it: drag a block to move it (5 minute grid), drag its bottom edge to resize, click an empty hour
 * to add a block (15 minute grid), click a block to open it. Keyboard: arrows move by 5 minutes, shift plus
 * arrows resize, Delete removes, Enter opens. Zoom buttons step through 44, 56, 72, 96 and 128 px per hour.
 * Gotcha: the axis is elastic, so a 5 minute block still gets a readable height and later hours shift down.
 */
import { useLocale } from '@blue-design/i18n/core';
import { Button } from '@blue-design/ui';
import { TriangleAlert, ZoomIn, ZoomOut } from 'lucide-react';
import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ProgressRing } from '../ProgressRing';
import { usePlannerT } from './planner-messages';
import {
  addBlockAt,
  DAY_FROM,
  DAY_TO,
  DEFAULT_ZOOM,
  elasticScale,
  formatClock,
  isCurrent,
  layoutLanes,
  moveBlock,
  nowLineY,
  type PlanBlock,
  resizeBlock,
  ZOOM_STEPS,
} from './planner-model';
import { usePlannerDrag } from './use-planner-drag';

export interface DayPlannerProps {
  blocks: readonly PlanBlock[];
  /** Minutes since midnight. The caller passes it, so a demo can freeze the clock. */
  now: number;
  from?: number;
  to?: number;
  /** Pixels per hour. Controlled when `onZoomChange` is given, otherwise starts here. */
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  onChange: (id: string, start: number, end: number) => void;
  onAdd?: (start: number, end: number) => void;
  onRemove?: (id: string) => void;
  onOpen?: (id: string) => void;
  className?: string;
}

const GUTTER = 52;
const GAP = 2;

/** Nearest zoom step at or above `value`. */
function stepIndex(value: number): number {
  const i = ZOOM_STEPS.findIndex((z) => z >= value);
  return i < 0 ? ZOOM_STEPS.length - 1 : i;
}

export function DayPlanner({
  blocks,
  now,
  from = DAY_FROM,
  to = DAY_TO,
  zoom: zoomProp,
  onZoomChange,
  onChange,
  onAdd,
  onRemove,
  onOpen,
  className,
}: DayPlannerProps) {
  const t = usePlannerT();
  const { locale } = useLocale();
  const lang = locale === 'en' ? 'en' : 'fr';
  const [zoomState, setZoomState] = useState(zoomProp ?? DEFAULT_ZOOM);
  const zoom =
    ZOOM_STEPS[stepIndex(onZoomChange ? (zoomProp ?? zoomState) : zoomState)] ?? DEFAULT_ZOOM;
  const setZoom = (z: number) => {
    setZoomState(z);
    onZoomChange?.(z);
  };
  const idx = stepIndex(zoom);

  const liveScale = useMemo(
    () => elasticScale(blocks, { from, to, pxPerHour: zoom, minBlockPx: 26 }),
    [blocks, from, to, zoom],
  );
  const drag = usePlannerDrag({ scale: liveScale, onChange, onOpen: (id) => onOpen?.(id) });
  const scale = drag.frozen ?? liveScale;

  const shown = useMemo(
    () =>
      blocks.map((b) =>
        drag.preview?.id === b.id ? { ...b, start: drag.preview.start, end: drag.preview.end } : b,
      ),
    [blocks, drag.preview],
  );
  const placed = useMemo(() => layoutLanes(shown), [shown]);

  const scroller = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  // Open on the present: the first paint scrolls so the now line sits a little below the top.
  useEffect(() => {
    if (!first.current || !scroller.current) return;
    first.current = false;
    scroller.current.scrollTop = Math.max(0, liveScale.yOf(now) - 90);
  }, [liveScale, now]);

  const bounds = { from: scale.from, to: scale.to };
  const nowY = nowLineY(scale, now);

  const addAt = (e: MouseEvent<HTMLDivElement>) => {
    if (!onAdd || e.target !== e.currentTarget) return;
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top;
    const r = addBlockAt(scale.minOf(y), bounds);
    onAdd(r.start, r.end);
  };

  const keys = (e: KeyboardEvent<HTMLElement>, b: PlanBlock) => {
    const dir = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (dir) {
      e.preventDefault();
      const r = e.shiftKey
        ? resizeBlock(b, b.end + dir * 5, bounds)
        : moveBlock(b, dir * 5, bounds);
      if (r.start !== b.start || r.end !== b.end) onChange(b.id, r.start, r.end);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      onRemove?.(b.id);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      onOpen?.(b.id);
    }
  };

  return (
    <section aria-label={t('Planner.Label')} className={`flex min-h-0 flex-col ${className ?? ''}`}>
      <div className="flex shrink-0 justify-end gap-1 pb-2">
        <Button
          variant="ghost"
          icon={<ZoomOut size={16} />}
          aria-label={t('Planner.ZoomOut.Action')}
          disabled={idx <= 0}
          onClick={() => setZoom(ZOOM_STEPS[idx - 1] ?? zoom)}
        />
        <Button
          variant="ghost"
          icon={<ZoomIn size={16} />}
          aria-label={t('Planner.ZoomIn.Action')}
          disabled={idx >= ZOOM_STEPS.length - 1}
          onClick={() => setZoom(ZOOM_STEPS[idx + 1] ?? zoom)}
        />
      </div>
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="relative" style={{ height: scale.height + 12, paddingTop: 6 }}>
          {scale.ticks(60).map((k) => (
            <div
              key={k.minute}
              className="pointer-events-none absolute inset-x-0"
              style={{ top: k.y + 6 }}
            >
              <span
                className="absolute -top-2 left-0 text-right text-mute text-xs tabular-nums"
                style={{ width: GUTTER - 10 }}
              >
                {formatClock(k.minute, lang)}
              </span>
              <div className="absolute border-line border-t" style={{ left: GUTTER, right: 0 }} />
            </div>
          ))}
          {/* The track: a click on it, not on a block, adds a block at that hour. */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: blocks carry the keyboard model; adding is a pointer shortcut */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer shortcut on an empty hour */}
          <div
            role="group"
            aria-label={t('Planner.Day.Label')}
            onClick={addAt}
            className="absolute"
            style={{
              left: GUTTER,
              right: 0,
              top: 6,
              height: scale.height,
              cursor: onAdd ? 'cell' : undefined,
            }}
          >
            {nowY !== null && (
              <div
                className="pointer-events-none absolute inset-x-0 top-0 bg-fg/5"
                style={{ height: nowY }}
                aria-hidden
              />
            )}
            {placed.map((b) => {
              const top = scale.yOf(b.start);
              const height = Math.max(scale.yOf(b.end) - top - GAP, 8);
              const flow = b.kind === 'flow';
              const late = flow && b.late;
              const accent = late ? 'var(--ap-warn)' : (b.accent ?? 'var(--ap-accent)');
              const times = { start: formatClock(b.start, lang), end: formatClock(b.end, lang) };
              const label = b.done
                ? t('Planner.Block.Done.Label', { title: b.title })
                : t(
                    late
                      ? 'Planner.Block.Late.Label'
                      : flow
                        ? 'Planner.Block.Flow.Label'
                        : 'Planner.Block.Fixed.Label',
                    {
                      title: b.title,
                      ...times,
                    },
                  );
              const dragging = drag.preview?.id === b.id;
              const style: CSSProperties = {
                top,
                height,
                left: `${(b.lane / b.lanes) * 100}%`,
                width: `calc(${100 / b.lanes}% - ${GAP}px)`,
                ['--ac' as string]: accent,
                touchAction: 'none',
              };
              const cls = [
                'absolute box-border flex select-none items-start gap-1.5 overflow-hidden rounded-blue-design px-2 py-0.5 text-fg text-xs leading-tight outline-none',
                'transition duration-500 motion-reduce:transition-none',
                dragging ? 'z-20 cursor-grabbing' : 'z-10 cursor-grab',
                b.done
                  ? 'bg-panel/60 opacity-60 shadow-[inset_3px_0_0_var(--ap-border-strong)]'
                  : flow
                    ? 'border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--ac)_50%,transparent)] bg-[color-mix(in_srgb,var(--ac)_5%,transparent)] hover:bg-[color-mix(in_srgb,var(--ac)_12%,transparent)] active:bg-[color-mix(in_srgb,var(--ac)_24%,transparent)]'
                    : 'bg-[color-mix(in_srgb,var(--ac)_16%,var(--ap-surface))] shadow-[inset_3px_0_0_var(--ac)] hover:bg-[color-mix(in_srgb,var(--ac)_25%,var(--ap-surface))] active:bg-[color-mix(in_srgb,var(--ac)_45%,var(--ap-surface))]',
                !b.done && isCurrent(b, now) && !flow
                  ? 'outline-2 outline-[color-mix(in_srgb,var(--ac)_55%,transparent)]'
                  : '',
              ].join(' ');
              return (
                // biome-ignore lint/a11y/useSemanticElements: a draggable block cannot be a native button (nested resize handle)
                <div
                  key={b.id}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  title={b.title}
                  data-block={b.id}
                  data-kind={b.kind}
                  className={cls}
                  style={style}
                  onPointerDown={(e) => drag.begin(e, b.id, 'move', { start: b.start, end: b.end })}
                  onPointerMove={drag.move}
                  onPointerUp={drag.end}
                  onPointerCancel={drag.cancel}
                  onKeyDown={(e) => keys(e, b)}
                >
                  {b.progress !== undefined && (
                    <span className="mt-px shrink-0">
                      <ProgressRing progress={b.progress} label={b.title} size={14} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 break-words font-medium">
                    {b.title}
                    {height >= 44 && (
                      <span className="block font-normal text-mute tabular-nums">
                        {times.start} - {times.end}
                      </span>
                    )}
                  </span>
                  {late && (
                    <TriangleAlert
                      size={14}
                      className="mt-px shrink-0 text-warn"
                      aria-label={t('Planner.Late.Label')}
                    />
                  )}
                  <span
                    role="separator"
                    aria-orientation="horizontal"
                    aria-label={t('Planner.Resize.Label', { title: b.title })}
                    className="absolute inset-x-0 bottom-0 h-2 cursor-ns-resize [@media(pointer:coarse)]:h-4"
                    style={{ touchAction: 'none' }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      drag.begin(e, b.id, 'resize', { start: b.start, end: b.end });
                    }}
                    onPointerMove={drag.move}
                    onPointerUp={drag.end}
                    onPointerCancel={drag.cancel}
                  />
                </div>
              );
            })}
            {nowY !== null && (
              <div
                role="img"
                aria-label={t('Planner.Now.Label', { time: formatClock(now, lang) })}
                className="pointer-events-none absolute inset-x-0 z-30 border-bad border-t-2"
                style={{ top: nowY }}
              >
                <span className="-left-1 -top-1.5 absolute size-2.5 rounded-full bg-bad" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
