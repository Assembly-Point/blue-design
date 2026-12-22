/**
 * Heatmap.tsx: a day by hour grid (7 by 24) where colour shows how busy each slot is.
 *
 * Context: a chart of @blue-design/charts, used for patterns such as "when do users come in". It sits in
 * ChartShell, so it also has a data table twin.
 * What it implements: Heatmap draws either filled cells or area-scaled dots. Dots read well in
 * print and forced-colour modes because the size carries the value, not only the colour. Arrow keys
 * move between cells. The pure helpers normaliseGrid (scales to 0..1) and peakCell (finds the
 * busiest slot for a one-line summary) are exported for reuse and tests.
 * scale="log" spreads skewed data (one busy hour would otherwise wash every other cell out), and a
 * legend under the grid maps colour back to values, so the colour is never the only key.
 * Gotcha: an empty or all-zero grid normalises to zeros, so nothing is painted rather than NaN.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { type KeyboardEvent, useRef, useState } from 'react';
import { ChartShell } from './ChartShell';
import { type ChartsMsgKey, useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { heatColor } from './palette';
import { clamp } from './zoom';

/** Day codes; the visible names come from the catalog (Charts.Heatmap.Day.*). */
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const dayKey = (d: number) => `Charts.Heatmap.Day.${DAYS[d] ?? 'Mon'}` as ChartsMsgKey;

export type HeatScale = 'linear' | 'log';

/**
 * Normalise a day x hour grid to 0..1. Linear divides by the max; log uses log(1 + v) so a few
 * huge values do not flatten the rest. Negative values count as 0. Empty or all-zero grids give zeros.
 */
export function normaliseGrid(grid: number[][], scale: HeatScale = 'linear'): number[][] {
  const f = scale === 'log' ? Math.log1p : (v: number) => v;
  const max = f(Math.max(0, ...grid.flat()));
  return grid.map((row) => row.map((v) => (max > 0 ? f(Math.max(0, v)) / max : 0)));
}

/** The busiest cell, for a one-line summary. */
export function peakCell(grid: number[][]): { day: number; hour: number; value: number } | null {
  let best: { day: number; hour: number; value: number } | null = null;
  for (let day = 0; day < grid.length; day++) {
    const row = grid[day] ?? [];
    for (let hour = 0; hour < row.length; hour++) {
      const value = row[hour] ?? 0;
      if (!best || value > best.value) best = { day, hour, value };
    }
  }
  return best;
}

const hh = (h: number) => `${String(h).padStart(2, '0')}:00`;

/** 7 days x 24 hours. `cells` = filled squares; `dots` = area-scaled circles (readable in print). */
export function Heatmap({
  title,
  grid,
  variant = 'cells',
  unit = '',
  scale = 'linear',
}: {
  title: string;
  grid: number[][];
  variant?: 'cells' | 'dots';
  unit?: string;
  /** log: for skewed counts (page views, visits) where one peak hides everything else. */
  scale?: HeatScale;
}) {
  const t = useT();
  const norm = normaliseGrid(grid, scale);
  const [hot, setHot] = useState<[number, number] | null>(null);
  const compare = useCompare();
  const refs = useRef(new Map<string, SVGRectElement>());
  const L = 34;
  const T = 4;
  const cw = 20;
  const ch = 20;
  const W = L + 24 * cw;
  const H = T + 7 * ch + 18;
  const peak = peakCell(grid);

  const onKey = (e: KeyboardEvent, d: number, h: number) => {
    if (compare.key(e, `${d}-${h}`)) return;
    const m: Record<string, [number, number]> = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    };
    const mv = m[e.key];
    if (!mv) return;
    e.preventDefault();
    const nd = clamp(d + mv[0], 0, 6);
    const nh = clamp(h + mv[1], 0, 23);
    refs.current.get(`${nd}-${nh}`)?.focus();
  };

  return (
    <ChartShell
      title={title}
      compare={
        <ComparePanel
          compare={compare}
          items={grid.flatMap((row, d) =>
            row.map((value, h) => ({
              id: `${d}-${h}`,
              label: t('Charts.Heatmap.Tip.Title', { day: t(dayKey(d)), hour: hh(h) }),
              metrics: [{ name: title, value, format: (v: number) => `${v}${unit}` }],
            })),
          )}
        />
      }
      table={{
        columns: [
          { key: 'day', label: t('Charts.Heatmap.Day.Label') },
          ...Array.from({ length: 24 }, (_, h) => ({ key: `h${h}`, label: `${h}`, numeric: true })),
        ],
        rows: grid.map((row, d) => ({
          day: t(dayKey(d)),
          ...Object.fromEntries(row.map((v, h) => [`h${h}`, v])),
        })),
      }}
    >
      <div className="relative">
        <svg
          className="apc-svg block w-full"
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={
            peak
              ? t('Charts.Heatmap.Peak.Label', {
                  title,
                  day: t(dayKey(peak.day)),
                  hour: hh(peak.hour),
                })
              : title
          }
        >
          {DAYS.map((d, i) => (
            <text key={d} x={L - 6} y={T + i * ch + ch / 2 + 4} textAnchor="end">
              {t(dayKey(i))}
            </text>
          ))}
          {[0, 6, 12, 18, 23].map((h) => (
            <text key={h} x={L + h * cw + cw / 2} y={H - 4} textAnchor="middle">
              {h}
            </text>
          ))}
          {norm.map((row, d) =>
            row.map((v, h) => {
              const x = L + h * cw;
              const y = T + d * ch;
              const active = hot?.[0] === d && hot[1] === h;
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed 7x24 grid, position is the identity
                <g key={`${d}-${h}`} opacity={compare.opacity(`${d}-${h}`)}>
                  {variant === 'cells' ? (
                    <rect
                      x={x + 1}
                      y={y + 1}
                      width={cw - 2}
                      height={ch - 2}
                      rx={3}
                      fill={v > 0 ? heatColor(0.12 + v * 0.88) : 'var(--ap-border)'}
                      fillOpacity={v > 0 ? 1 : 0.4}
                    />
                  ) : (
                    <circle
                      cx={x + cw / 2}
                      cy={y + ch / 2}
                      r={v > 0 ? 2 + Math.sqrt(v) * 7.5 : 1.5}
                      fill={v > 0 ? heatColor(0.35 + v * 0.65) : 'var(--ap-border)'}
                    />
                  )}
                  <rect
                    ref={(el) => {
                      if (el) refs.current.set(`${d}-${h}`, el);
                    }}
                    x={x}
                    y={y}
                    width={cw}
                    height={ch}
                    fill="transparent"
                    stroke={active || compare.has(`${d}-${h}`) ? 'var(--ap-text)' : 'none'}
                    strokeWidth={2}
                    tabIndex={d === 0 && h === 0 ? 0 : -1}
                    role="button"
                    aria-pressed={compare.has(`${d}-${h}`)}
                    onClick={() => compare.toggle(`${d}-${h}`)}
                    aria-label={t('Charts.Heatmap.Cell.Label', {
                      day: t(dayKey(d)),
                      hour: hh(h),
                      value: grid[d]?.[h] ?? 0,
                      unit,
                    })}
                    onPointerEnter={() => setHot([d, h])}
                    onPointerLeave={() => setHot(null)}
                    onFocus={() => setHot([d, h])}
                    onBlur={() => setHot(null)}
                    onKeyDown={(e) => onKey(e, d, h)}
                    className="apc-focus cursor-pointer"
                  />
                </g>
              );
            }),
          )}
        </svg>
        {peak && peak.value > 0 && (
          <div
            className="mt-1 flex items-center justify-end gap-2 text-[11px] text-[var(--ap-text-muted)] tabular-nums"
            aria-hidden
          >
            <span>0{unit}</span>
            <span
              className="h-2 w-24 rounded-[4px]"
              style={{
                background: `linear-gradient(to right, ${[0, 0.25, 0.5, 0.75, 1]
                  .map((v) => heatColor(variant === 'cells' ? 0.12 + v * 0.88 : 0.35 + v * 0.65))
                  .join(', ')})`,
              }}
            />
            <span>
              {scale === 'log'
                ? t('Charts.Heatmap.Legend.Log', { value: `${peak.value}${unit}` })
                : `${peak.value}${unit}`}
            </span>
          </div>
        )}
        {hot && (
          <div
            role="status"
            className="apc-tip"
            style={{
              top: 0,
              left: `${clamp(((L + hot[1] * cw) / W) * 100, 0, 70)}%`,
              marginTop: 0,
            }}
          >
            <div className="font-medium">
              {t('Charts.Heatmap.Tip.Title', { day: t(dayKey(hot[0])), hour: hh(hot[1]) })}
            </div>
            <div className="tabular-nums">
              {grid[hot[0]]?.[hot[1]] ?? 0}
              {unit}
            </div>
          </div>
        )}
      </div>
    </ChartShell>
  );
}
