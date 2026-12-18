/**
 * BarChart.tsx: bar charts for comparing a few categories, as vertical bars or as a ranked list.
 *
 * Context: a chart from @blue-design/charts, placed inside ChartShell so it gets the title, the
 * data-table twin and the legend frame that every chart shares.
 * What it implements: BarChart draws SVG columns on a nice-number value axis, with rounded data
 * ends, one colour and a tooltip per bar; each bar is focusable so keyboard users get the same
 * information. BarList is the phone-friendly alternative: horizontal HTML bars whose labels wrap.
 * Why: long labels fit better in a list, and the list needs no fixed width. The sizes come from
 * useResizeObserver, so the chart redraws when its container changes.
 * Gotcha: the axis top is taken from niceTicks, so an all-zero data set still shows a 0 to 1 axis.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { useState } from 'react';
import { ChartShell } from './ChartShell';
import { useT } from './catalog';
import { useResizeObserver } from './hooks';
import { bandScale, formatCompact, linearScale, niceTicks } from './scale';
import type { Datum } from './types';

const M = { l: 40, r: 8, t: 8, b: 26 };

function tableOf(title: string, data: Datum[], valueLabel: string) {
  return {
    columns: [
      { key: 'label', label: title },
      { key: 'value', label: valueLabel, numeric: true },
    ],
    rows: data.map((d) => ({ label: d.label, value: d.value })),
  };
}

/** Vertical bars: 4px rounded data ends on the baseline, 1 colour, per-bar tooltip, focusable. */
export function BarChart({
  title,
  data,
  height = 200,
  format = formatCompact,
}: {
  title: string;
  data: Datum[];
  height?: number;
  format?: (v: number) => string;
}) {
  const t = useT();
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const [hot, setHot] = useState<number | null>(null);
  const w = size.width;
  const ph = height - M.t - M.b;
  const ticks = niceTicks(0, Math.max(...data.map((d) => d.value), 1), 4);
  const top = ticks[ticks.length - 1] ?? 1;
  const y = linearScale(0, top, M.t + ph, M.t);
  const band = bandScale(data.length, M.l, w - M.r, 0.3);
  const every = Math.ceil(data.length / Math.max(1, Math.floor((w - M.l) / 48)));
  const d = hot !== null ? data[hot] : undefined;
  return (
    <ChartShell title={title} table={tableOf(title, data, t('Charts.Bar.Value.Label'))}>
      <div ref={ref} className="relative w-full" style={{ height }}>
        {w > 0 && (
          <svg className="apc-svg block" width={w} height={height} role="img" aria-label={title}>
            {ticks.map((t) => (
              <g key={t}>
                <line className="apc-grid" x1={M.l} x2={w - M.r} y1={y(t)} y2={y(t)} />
                <text x={M.l - 6} y={y(t) + 4} textAnchor="end">
                  {format(t)}
                </text>
              </g>
            ))}
            {data.map((b, i) => {
              const h = Math.max(0, y(0) - y(b.value));
              const x0 = band.start(i);
              const r = Math.min(4, band.width / 2, h);
              const itemLabel = t('Charts.Bar.Item.Label', {
                label: b.label,
                value: format(b.value),
              });
              return (
                <g key={b.id}>
                  <path
                    d={`M${x0},${y(0)}V${y(0) - h + r}Q${x0},${y(0) - h} ${x0 + r},${y(0) - h}H${x0 + band.width - r}Q${x0 + band.width},${y(0) - h} ${x0 + band.width},${y(0) - h + r}V${y(0)}Z`}
                    fill="var(--ap-chart-1)"
                    opacity={hot === null || hot === i ? 1 : 0.55}
                  />
                  {/* hit target wider than the mark */}
                  <rect
                    x={x0 - (band.step - band.width) / 2}
                    y={M.t}
                    width={band.step}
                    height={ph}
                    fill="transparent"
                    tabIndex={0}
                    role="img"
                    className="apc-focus"
                    aria-label={itemLabel}
                    onPointerEnter={() => setHot(i)}
                    onPointerLeave={() => setHot(null)}
                    onFocus={() => setHot(i)}
                    onBlur={() => setHot(null)}
                  >
                    {/* native tooltip on hover, same text as the accessible name */}
                    <title>{itemLabel}</title>
                  </rect>
                  {i % every === 0 && (
                    <text x={x0 + band.width / 2} y={height - 8} textAnchor="middle">
                      {b.label}
                    </text>
                  )}
                </g>
              );
            })}
            <line className="apc-axis" x1={M.l} x2={w - M.r} y1={y(0)} y2={y(0)} />
          </svg>
        )}
        {d && hot !== null && (
          <div
            className="apc-tip"
            role="status"
            style={{
              top: M.t,
              left: Math.min(
                Math.max(0, band.start(hot) + band.width / 2 - 64),
                Math.max(0, w - 140),
              ),
            }}
          >
            <div className="font-medium">{d.label}</div>
            <div className="tabular-nums">{format(d.value)}</div>
          </div>
        )}
      </div>
    </ChartShell>
  );
}

/** Horizontal ranked bars in HTML: labels wrap, never crop; the value sits at the bar end. */
export function BarList({
  title,
  data,
  format = formatCompact,
}: {
  title: string;
  data: Datum[];
  format?: (v: number) => string;
}) {
  const t = useT();
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ChartShell title={title} table={tableOf(title, data, t('Charts.Bar.Value.Label'))}>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {data.map((d) => (
          <li key={d.id} className="flex flex-col gap-0.5 text-xs">
            <div className="flex items-baseline justify-between gap-2 text-[var(--ap-text)]">
              <span>{d.label}</span>
              <span className="tabular-nums text-[var(--ap-text-muted)]">{format(d.value)}</span>
            </div>
            <div
              role="img"
              aria-label={t('Charts.Bar.Item.Label', { label: d.label, value: format(d.value) })}
              className="h-2 rounded-[4px]"
              style={{
                width: `${(d.value / max) * 100}%`,
                minWidth: d.value > 0 ? 4 : 0,
                background: 'var(--ap-chart-1)',
              }}
            />
          </li>
        ))}
      </ul>
    </ChartShell>
  );
}
