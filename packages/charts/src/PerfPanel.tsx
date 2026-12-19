/**
 * PerfPanel.tsx: the live performance panel: frame rate, a frame timeline, and where time goes.
 *
 * Context: Blue Design apps can show a performance panel so developers and curious users can see whether
 * the app is smooth. It is part of the performance work described in the adaptive mode, and it is
 * shown on the demo pages and in the apps' settings.
 * What it implements: PerfPanel displays the summary KPIs (fps, average, 95th percentile, worst
 * frame, share over budget), a timeline of recent frames where a click selects one, a flame-style
 * view of its spans, and a self-time table. It runs QualityAdvisor on every fps sample: when the
 * frame rate stays low for a few seconds, quality steps down one level, and Undo reverts it.
 * The maths comes from perf.ts; the advisor rules come from advisor.ts.
 * Gotcha: the compact variant keeps the same advisor, so phones get the same protection.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { ListFilter, Undo2, Zap, ZoomOut } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type Advice, QualityAdvisor } from './advisor';
import { useT } from './catalog';
import { DataTable } from './DataTable';
import { useResizeObserver } from './hooks';
import { PerfToolbar } from './PerfToolbar';
import { seriesColor } from './palette';
import { type FrameRecord, layoutFlame, selfTimes, summarize } from './perf';
import { perfReport, toChromeTrace, watchLongTasks } from './perfExport';
import { Meter, StatTile } from './Stat';
import { linearScale } from './scale';

const BUDGET = 1000 / 60;

function Timeline({
  frames,
  selected,
  onSelect,
}: {
  frames: FrameRecord[];
  selected: number;
  onSelect: (i: number) => void;
}) {
  const t = useT();
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const h = 72;
  const maxMs = Math.max(BUDGET * 2, ...frames.map((f) => f.ms));
  const y = linearScale(0, maxMs, h - 2, 2);
  const bw = frames.length ? size.width / frames.length : 0;
  return (
    <div ref={ref} className="w-full">
      {size.width > 0 && (
        <svg
          className="apc-svg block"
          width={size.width}
          height={h}
          role="listbox"
          aria-label={t('Charts.Perf.Timeline.Label')}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') onSelect(Math.max(0, selected - 1));
            else if (e.key === 'ArrowRight') onSelect(Math.min(frames.length - 1, selected + 1));
            else return;
            e.preventDefault();
          }}
        >
          <line className="apc-grid" x1={0} x2={size.width} y1={y(BUDGET)} y2={y(BUDGET)} />
          <text x={2} y={y(BUDGET) - 3}>
            16.7 ms
          </text>
          {frames.map((f, i) => {
            const slow = f.ms > BUDGET * 2;
            const over = f.ms > BUDGET + 0.5;
            return (
              <rect
                key={f.t}
                role="option"
                aria-selected={i === selected}
                aria-label={t('Charts.Perf.Frame.Label', {
                  index: i + 1,
                  ms: f.ms.toFixed(1),
                })}
                x={i * bw}
                y={y(f.ms)}
                width={Math.max(1, bw - 1)}
                height={h - 2 - y(f.ms)}
                fill={slow ? 'var(--ap-danger)' : over ? 'var(--ap-warn)' : 'var(--ap-chart-1)'}
                stroke={i === selected ? 'var(--ap-text)' : 'none'}
                onClick={() => onSelect(i)}
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}

function Flame({ frame }: { frame: FrameRecord | undefined }) {
  const t = useT();
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const [focus, setFocus] = useState<[number, number]>([0, 1]);
  const [hot, setHot] = useState<string | null>(null);
  const frameKey = frame?.t;
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset the zoom when another frame is picked
  useEffect(() => setFocus([0, 1]), [frameKey]);
  const boxes = useMemo(() => (frame ? layoutFlame(frame.spans, frame.ms) : []), [frame]);
  const rowH = 20;
  const depth = Math.max(0, ...boxes.map((b) => b.depth)) + 1;
  const x = linearScale(focus[0], focus[1], 0, size.width);
  const zoomed = focus[0] > 0 || focus[1] < 1;
  return (
    <div ref={ref} className="w-full">
      {size.width > 0 && frame && (
        <svg
          className="apc-svg block"
          width={size.width}
          height={depth * rowH + 2}
          role="img"
          aria-label={t('Charts.Perf.Flame.Label', { ms: frame.ms.toFixed(1) })}
        >
          {boxes.map((b) => {
            const bx = x(b.x);
            const bw = x(b.x + b.w) - bx;
            if (bx + bw < 0 || bx > size.width) return null;
            const id = `${b.name}-${b.depth}-${b.x}`;
            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-label={t('Charts.Perf.Span.Label', {
                  name: b.name,
                  ms: b.dur.toFixed(2),
                })}
                className="apc-focus"
                onClick={() => setFocus([b.x, b.x + b.w])}
                onKeyDown={(e) => e.key === 'Enter' && setFocus([b.x, b.x + b.w])}
                onPointerEnter={() => setHot(id)}
                onPointerLeave={() => setHot(null)}
              >
                <rect
                  x={bx}
                  y={b.depth * rowH + 1}
                  width={Math.max(1, bw - 2)}
                  height={rowH - 2}
                  rx={3}
                  fill={seriesColor(b.depth)}
                  opacity={hot && hot !== id ? 0.6 : 1}
                />
                {bw > 44 && (
                  <text
                    x={bx + 5}
                    y={b.depth * rowH + 14}
                    style={{ fill: 'var(--ap-chart-ink)', pointerEvents: 'none' }}
                  >
                    {b.name} {b.dur.toFixed(1)}
                  </text>
                )}
                <title>
                  {t('Charts.Perf.Span.Tooltip', { name: b.name, ms: b.dur.toFixed(2) })}
                </title>
              </g>
            );
          })}
        </svg>
      )}
      {zoomed && (
        <button
          type="button"
          className="apc-focus mt-1 inline-flex items-center gap-1 rounded px-1 text-xs text-[var(--ap-accent)]"
          onClick={() => setFocus([0, 1])}
        >
          <ZoomOut size={12} aria-hidden />
          {t('Charts.Perf.ResetZoom.Action')}
        </button>
      )}
    </div>
  );
}

export interface PerfPanelProps {
  frames: FrameRecord[];
  variant?: 'full' | 'compact';
  /** Quality rungs best to worst. With onQualityChange, the panel auto-lowers quality when fps sags. */
  ladder?: string[];
  quality?: string;
  onQualityChange?: (level: string, auto: boolean) => void;
  /** Names the app in the copied report and the saved trace file. */
  appName?: string;
}

export function PerfPanel({
  frames: liveFrames,
  variant = 'full',
  ladder,
  quality,
  onQualityChange,
  appName = 'app',
}: PerfPanelProps) {
  const t = useT();
  // Paused: the panel keeps showing the frames it had when Pause was pressed, so a slow frame
  // stays put while it is studied. The app keeps recording; only the view freezes.
  const [pausedFrames, setPausedFrames] = useState<FrameRecord[] | null>(null);
  const frames = pausedFrames ?? liveFrames;
  const [longTasks, setLongTasks] = useState<number | null>(null);
  useEffect(() => {
    const watcher = watchLongTasks(setLongTasks);
    if (watcher.supported) setLongTasks(0);
    return watcher.stop;
  }, []);
  const s = useMemo(() => summarize(frames), [frames]);
  const worst = useMemo(
    () => frames.reduce((m, f, i) => (f.ms > (frames[m]?.ms ?? 0) ? i : m), 0),
    [frames],
  );
  const [pick, setPick] = useState<number | null>(null);
  const idx = Math.min(pick ?? worst, Math.max(0, frames.length - 1));
  const frame = frames[idx];

  const advisor = useRef<QualityAdvisor | null>(null);
  const [notice, setNotice] = useState<Advice | null>(null);
  if (ladder && !advisor.current)
    advisor.current = new QualityAdvisor({ ladder, initial: quality });
  useEffect(() => {
    if (quality) advisor.current?.setLevel(quality);
  }, [quality]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: sample once per summary update
  useEffect(() => {
    const a = advisor.current;
    if (!a || !onQualityChange || s.frames < 30) return;
    const adv = a.sample(Date.now(), s.fps);
    if (adv) {
      onQualityChange(adv.to, true);
      setNotice(adv);
    }
  }, [s.fps, s.frames]);

  const kpis = (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      <StatTile
        label={t('Charts.Perf.Fps.Label')}
        value={s.fps.toFixed(0)}
        trend={frames.slice(-40).map((f) => 1000 / f.ms)}
      />
      <StatTile label={t('Charts.Perf.FrameAvg.Label')} value={s.avgMs.toFixed(1)} unit="ms" />
      <StatTile label={t('Charts.Perf.FrameP95.Label')} value={s.p95Ms.toFixed(1)} unit="ms" />
      <StatTile label={t('Charts.Perf.Worst.Label')} value={s.worstMs.toFixed(1)} unit="ms" />
      <StatTile
        label={t('Charts.Perf.OverBudget.Label')}
        value={(s.overBudget * 100).toFixed(0)}
        unit="%"
      />
      {longTasks !== null && (
        <StatTile label={t('Charts.Perf.LongTasks.Label')} value={String(longTasks)} />
      )}
    </div>
  );
  const banner = notice && (
    <div
      role="status"
      className="flex items-center justify-between gap-2 rounded-[var(--ap-radius-sm)] border border-[var(--ap-border)] bg-[var(--ap-bg)] px-2 py-1.5 text-xs text-[var(--ap-text)]"
    >
      <span className="inline-flex items-center gap-1.5">
        <Zap size={14} aria-hidden="true" />
        {t('Charts.Perf.Quality.Lowered', {
          from: notice.from,
          to: notice.to,
          fps: notice.fps,
          seconds: notice.seconds,
        })}
      </span>
      <button
        type="button"
        className="apc-focus inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[var(--ap-accent)] hover:bg-[var(--ap-border)] active:bg-[color-mix(in_srgb,var(--ap-border),var(--ap-text)_14%)]"
        onClick={() => {
          const a = advisor.current;
          if (a?.undo(Date.now())) {
            onQualityChange?.(a.level, false);
            setNotice(null);
          }
        }}
      >
        <Undo2 size={12} aria-hidden="true" />
        {t('Charts.Perf.Undo.Action')}
      </button>
    </div>
  );

  if (variant === 'compact') {
    return (
      <section
        aria-label={t('Charts.Perf.Panel.Label')}
        className="flex flex-col gap-2 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3"
      >
        {banner}
        <Meter
          label={t('Charts.Perf.Fps.Label')}
          value={s.fps}
          max={120}
          format={(v) => `${Math.round(v)} fps`}
        />
        <Meter
          label={t('Charts.Perf.OverBudget.Label')}
          value={s.overBudget * 100}
          warn={10}
          bad={30}
          format={(v) => `${Math.round(v)}%`}
        />
        <Meter
          label={t('Charts.Perf.WorstFrame.Label')}
          value={s.worstMs}
          max={100}
          warn={33}
          bad={50}
          format={(v) => `${v.toFixed(1)} ms`}
        />
      </section>
    );
  }

  const rows = frame
    ? selfTimes(frame.spans).map((t) => ({ name: t.name, ms: Number(t.ms.toFixed(2)) }))
    : [];
  return (
    <section
      aria-label={t('Charts.Perf.Panel.Label')}
      className="flex flex-col gap-3 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3"
    >
      {banner}
      <PerfToolbar
        appName={appName}
        paused={pausedFrames !== null}
        onPausedChange={(paused) => setPausedFrames(paused ? [...liveFrames] : null)}
        report={() =>
          perfReport(s, {
            app: appName,
            quality,
            longTasks: longTasks ?? undefined,
            slowest: rows,
            device: typeof navigator === 'undefined' ? undefined : navigator.userAgent,
          })
        }
        trace={() => toChromeTrace(frames, appName)}
      />
      {kpis}
      <Timeline frames={frames} selected={idx} onSelect={setPick} />
      <div className="text-xs text-[var(--ap-text-muted)]">
        {t('Charts.Perf.Frame.Position', {
          index: idx + 1,
          count: frames.length,
          ms: frame ? frame.ms.toFixed(1) : '0',
        })}
        {pick !== null && (
          <button
            type="button"
            className="apc-focus ml-2 inline-flex items-center gap-1 rounded px-1 text-[var(--ap-accent)]"
            onClick={() => setPick(null)}
          >
            <ListFilter size={12} aria-hidden />
            {t('Charts.Perf.ShowSlowest.Action')}
          </button>
        )}
      </div>
      <Flame frame={frame} />
      <DataTable
        caption={t('Charts.Perf.SelfTime.Caption')}
        columns={[
          { key: 'name', label: t('Charts.Perf.SelfTime.Span.Label') },
          { key: 'ms', label: t('Charts.Perf.SelfTime.Ms.Label'), numeric: true },
        ]}
        rows={rows}
      />
    </section>
  );
}
