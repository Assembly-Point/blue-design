/**
 * Scatter.tsx: points on two value axes (linear, log or time), with size and heat as extra channels.
 *
 * Context: the analytics dashboard compares posts by reach and engagement (log by log) and pages by
 * date and views (time by log). It sits in ChartShell, so it has the same caption and data table twin
 * as every other chart.
 * What it implements: area-scaled points (`size`), heat colour (`heat`, 0..1), dashed split lines,
 * an optional trend line, labels for chosen points that never overlap, and a tooltip on hover or
 * focus. One point is in the tab order; arrow keys walk the rest left to right, Esc leaves.
 * Gotcha: on a log axis, 0 and negative values sit on the axis floor (the table keeps the real value).
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { type KeyboardEvent, useMemo, useRef, useState } from 'react';
import { ChartShell } from './ChartShell';
import { useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { useResizeObserver } from './hooks';
import { heatColor, seriesColor } from './palette';
import { formatCompact } from './scale';
import {
  type AxisScale,
  axisDomain,
  axisTicks,
  placeLabels,
  project,
  readingOrder,
} from './scatterModel';
import { clamp } from './zoom';

export interface ScatterPoint {
  x: number;
  y: number;
  /** Shown in the tooltip, the table and (for `labelled` points) beside the point. */
  label: string;
  /** Point area follows this value (sqrt scale). Omit for equal points. */
  size?: number;
  /** 0..1 heat colour. Omit for the first series colour. */
  heat?: number;
}

export interface ScatterProps {
  title: string;
  points: ScatterPoint[];
  xTitle: string;
  yTitle: string;
  xScale?: AxisScale;
  yScale?: AxisScale;
  /** Tick and tooltip text; defaults: compact numbers, short dates on a time axis. */
  xFormat?: (v: number) => string;
  yFormat?: (v: number) => string;
  /** Dashed reference lines, such as a median. */
  xSplit?: number;
  ySplit?: number;
  /** Trend line as [x, y] pairs in data units. */
  trend?: Array<[number, number]>;
  /** Indices of points whose label is drawn on the chart. */
  labelled?: number[];
  height?: number;
}

const M = { l: 48, r: 14, t: 22, b: 40 };
const R_MIN = 3;
const R_MAX = 14;

const shortDate = (v: number) =>
  new Date(v).toLocaleDateString(
    typeof document === 'undefined' ? undefined : document.documentElement.lang || undefined,
    { month: 'short', day: 'numeric' },
  );

export function Scatter({
  title,
  points,
  xTitle,
  yTitle,
  xScale = 'linear',
  yScale = 'linear',
  xFormat,
  yFormat,
  xSplit,
  ySplit,
  trend,
  labelled = [],
  height = 320,
}: ScatterProps) {
  const t = useT();
  const [ref, { width: w }] = useResizeObserver<HTMLDivElement>();
  const [hot, setHot] = useState<number | null>(null);
  const [rover, setRover] = useState(0);
  const compare = useCompare();
  const marks = useRef(new Map<number, SVGCircleElement>());

  const fx = xFormat ?? (xScale === 'time' ? shortDate : formatCompact);
  const fy = yFormat ?? (yScale === 'time' ? shortDate : formatCompact);
  const xd = useMemo(
    () =>
      axisDomain(
        points.map((p) => p.x),
        xScale,
      ),
    [points, xScale],
  );
  const yd = useMemo(
    () =>
      axisDomain(
        points.map((p) => p.y),
        yScale,
      ),
    [points, yScale],
  );
  const order = useMemo(() => readingOrder(points), [points]);
  const maxSize = Math.max(0, ...points.map((p) => p.size ?? 0));

  const pw = Math.max(0, w - M.l - M.r);
  const ph = Math.max(0, height - M.t - M.b);
  // Points at the ends of the domain stay whole: the data area is inset by half the largest mark.
  const inset = R_MAX / 2;
  const x = (v: number) => M.l + inset + clamp(project(v, xd, xScale), 0, 1) * (pw - 2 * inset);
  const y = (v: number) =>
    M.t + ph - inset - clamp(project(v, yd, yScale), 0, 1) * (ph - 2 * inset);
  const r = (p: ScatterPoint) =>
    p.size != null && maxSize > 0
      ? R_MIN + Math.sqrt(Math.max(0, p.size) / maxSize) * (R_MAX - R_MIN)
      : 5;
  const fill = (p: ScatterPoint) =>
    p.heat != null ? heatColor(0.3 + clamp(p.heat, 0, 1) * 0.7) : seriesColor(0);

  const axisName = (name: string, scale: AxisScale) =>
    scale === 'log' ? t('Charts.Scatter.Log.Label', { axis: name }) : name;

  const labels = placeLabels(
    labelled.flatMap((i) => {
      const p = points[i];
      return p ? [{ px: x(p.x), py: y(p.y), r: r(p), w: p.label.length * 6.2 }] : [];
    }),
    M.l + pw,
  );
  const labelledPoints = labelled.filter((i) => points[i]);

  const pointName = (p: ScatterPoint) =>
    t('Charts.Scatter.Point.Label', { label: p.label, xTitle, x: fx(p.x), yTitle, y: fy(p.y) });

  const onKey = (e: KeyboardEvent, i: number) => {
    const at = order.indexOf(i);
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    if (compare.key(e, String(i))) return;
    if (e.key === 'Escape') {
      setHot(null);
      (e.currentTarget as SVGElement).blur();
      return;
    }
    let next: number | undefined;
    if (e.key === 'Home') next = order[0];
    else if (e.key === 'End') next = order[order.length - 1];
    else if (step[e.key]) next = order[clamp(at + (step[e.key] ?? 0), 0, order.length - 1)];
    if (next == null) return;
    e.preventDefault();
    setRover(next);
    marks.current.get(next)?.focus();
  };

  const tip = hot != null ? points[hot] : undefined;
  const tipX = tip ? x(tip.x) : 0;
  const tipLeft = tipX > w * 0.6;

  return (
    <ChartShell
      title={title}
      compare={
        <ComparePanel
          compare={compare}
          items={points.map((p, i) => ({
            id: String(i),
            label: p.label,
            metrics: [
              { name: xTitle, value: p.x, format: fx },
              { name: yTitle, value: p.y, format: fy },
              ...(maxSize > 0
                ? [{ name: t('Charts.Scatter.Size.Label'), value: p.size ?? 0 }]
                : []),
            ],
          }))}
        />
      }
      table={{
        columns: [
          { key: 'label', label: t('Charts.Scatter.Name.Label') },
          { key: 'x', label: xTitle, numeric: xScale !== 'time' },
          { key: 'y', label: yTitle, numeric: yScale !== 'time' },
          ...(maxSize > 0
            ? [{ key: 'size', label: t('Charts.Scatter.Size.Label'), numeric: true }]
            : []),
        ],
        rows: points.map((p) => ({
          label: p.label,
          x: xScale === 'time' ? fx(p.x) : p.x,
          y: yScale === 'time' ? fy(p.y) : p.y,
          ...(maxSize > 0 ? { size: p.size ?? 0 } : {}),
        })),
      }}
    >
      <div ref={ref} className="relative w-full" style={{ height }}>
        {w > 0 && (
          <svg
            className="apc-svg block"
            width={w}
            height={height}
            role="group"
            aria-label={t('Charts.Scatter.Summary.Label', { title, count: points.length })}
          >
            <text x={M.l} y={12} textAnchor="start">
              {axisName(yTitle, yScale)}
            </text>
            {axisTicks(yd, yScale).map((v) => (
              <g key={`y${v}`}>
                <line className="apc-grid" x1={M.l} x2={M.l + pw} y1={y(v)} y2={y(v)} />
                <text x={M.l - 6} y={y(v) + 4} textAnchor="end">
                  {fy(v)}
                </text>
              </g>
            ))}
            <line className="apc-axis" x1={M.l} x2={M.l + pw} y1={M.t + ph} y2={M.t + ph} />
            {axisTicks(xd, xScale, pw < 360 ? 3 : 5).map((v) => (
              <text key={`x${v}`} x={x(v)} y={M.t + ph + 16} textAnchor="middle">
                {fx(v)}
              </text>
            ))}
            <text x={M.l + pw} y={height - 4} textAnchor="end">
              {axisName(xTitle, xScale)}
            </text>
            {xSplit != null && (
              <line
                className="apc-axis"
                strokeDasharray="4 4"
                x1={x(xSplit)}
                x2={x(xSplit)}
                y1={M.t}
                y2={M.t + ph}
              />
            )}
            {ySplit != null && (
              <line
                className="apc-axis"
                strokeDasharray="4 4"
                x1={M.l}
                x2={M.l + pw}
                y1={y(ySplit)}
                y2={y(ySplit)}
              />
            )}
            {trend && trend.length > 1 && (
              <path
                d={trend.map(([a, b], i) => `${i ? 'L' : 'M'}${x(a)},${y(b)}`).join('')}
                fill="none"
                stroke={seriesColor(2)}
                strokeWidth={2.4}
                pointerEvents="none"
              />
            )}
            {points.map((p, i) => (
              <circle
                // biome-ignore lint/suspicious/noArrayIndexKey: points have no id; index is their identity here
                key={i}
                ref={(el) => {
                  if (el) marks.current.set(i, el);
                  else marks.current.delete(i);
                }}
                cx={x(p.x)}
                cy={y(p.y)}
                r={r(p)}
                fill={fill(p)}
                fillOpacity={
                  (hot == null ? compare.opacity(String(i)) === 1 : hot === i) ? 0.82 : 0.35
                }
                stroke={
                  hot === i || compare.has(String(i)) ? 'var(--ap-text)' : 'var(--ap-surface)'
                }
                strokeWidth={hot === i || compare.has(String(i)) ? 2 : 0.75}
                tabIndex={i === rover ? 0 : -1}
                role="button"
                aria-pressed={compare.has(String(i))}
                onClick={() => compare.toggle(String(i))}
                aria-label={pointName(p)}
                className="apc-focus cursor-pointer"
                onPointerEnter={() => setHot(i)}
                onPointerLeave={() => setHot(null)}
                onFocus={() => {
                  setHot(i);
                  setRover(i);
                }}
                onBlur={() => setHot(null)}
                onKeyDown={(e) => onKey(e, i)}
              />
            ))}
            <g pointerEvents="none" aria-hidden="true">
              {labels.map((l, n) =>
                l ? (
                  <text
                    key={labelledPoints[n]}
                    x={l.x}
                    y={l.y + 4}
                    textAnchor={l.anchor}
                    fontWeight={600}
                  >
                    {points[labelledPoints[n] ?? 0]?.label}
                  </text>
                ) : null,
              )}
            </g>
          </svg>
        )}
        {tip && (
          <div
            className="apc-tip"
            role="status"
            style={{
              top: clamp(y(tip.y) - 12, 0, height - 60),
              left: tipLeft ? undefined : tipX + 12,
              right: tipLeft ? w - tipX + 12 : undefined,
            }}
          >
            <div className="mb-1 font-medium">{tip.label}</div>
            <div className="tabular-nums">
              {t('Charts.Scatter.Tip.Value', { name: xTitle, value: fx(tip.x) })}
            </div>
            <div className="tabular-nums">
              {t('Charts.Scatter.Tip.Value', { name: yTitle, value: fy(tip.y) })}
            </div>
          </div>
        )}
      </div>
    </ChartShell>
  );
}
