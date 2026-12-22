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
 * A datum with partial: true (a period still running) is hatched with a dashed edge and reads
 * "(in progress)" in its label, so a half month does not look like a drop.
 * Category names wrap under their bar. Names are only skipped when a single word is wider than its bar's slot.
 * Gotcha: the axis top is taken from niceTicks, so an all-zero data set still shows a 0 to 1 axis.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { useId, useState } from 'react';
import { ChartShell } from './ChartShell';
import { useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { useResizeObserver } from './hooks';
import { LABEL_LINE_PX, labelWidth, wrapLabel } from './labelFit';
import { bandScale, formatCompact, linearScale, niceTicks } from './scale';
import type { Datum } from './types';

const M = { l: 40, r: 8, t: 8, b: 26 };

type T = ReturnType<typeof useT>;

/** The datum's label, with "(in progress)" when its period is still running. */
function labelOf(t: T, d: Datum) {
  return d.partial ? t('Charts.Partial.Label', { label: d.label }) : d.label;
}

function tableOf(t: T, title: string, data: Datum[]) {
  return {
    columns: [
      { key: 'label', label: title },
      { key: 'value', label: t('Charts.Bar.Value.Label'), numeric: true },
    ],
    rows: data.map((d) => ({ label: labelOf(t, d), value: d.value })),
  };
}

function compareOf(t: T, data: Datum[], format: (v: number) => string) {
  return data.map((d) => ({
    id: d.id,
    label: labelOf(t, d),
    metrics: [{ name: t('Charts.Bar.Value.Label'), value: d.value, format }],
  }));
}

/** Diagonal hatch in the bar colour, for bars whose period is still running. */
function Hatch({ id }: { id: string }) {
  return (
    <pattern
      id={id}
      width={6}
      height={6}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <rect width={6} height={6} fill="var(--ap-chart-1)" opacity={0.25} />
      <line x1={0} y1={0} x2={0} y2={6} stroke="var(--ap-chart-1)" strokeWidth={3} />
    </pattern>
  );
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
  const compare = useCompare();
  const hatch = `apc-hatch-${useId().replace(/:/g, '')}`;
  const w = size.width;
  const band = bandScale(data.length, M.l, w - M.r, 0.3);
  // Room for one label: its bar's slot minus a gap, so neighbours never touch.
  const slot = band.step - 6;
  const longestWord = Math.max(
    0,
    ...data.flatMap((b) => b.label.split(/\s+/).map((word) => labelWidth(word))),
  );
  const every = band.step > 0 ? Math.max(1, Math.ceil((longestWord + 6) / band.step)) : 1;
  const names = data.map((b) => wrapLabel(b.label, slot + (every - 1) * band.step));
  const lines = Math.max(1, ...names.map((n, i) => (i % every === 0 ? n.length : 1)));
  const bottom = M.b + (lines - 1) * LABEL_LINE_PX;
  const ph = height - M.t - bottom;
  const ticks = niceTicks(0, Math.max(...data.map((d) => d.value), 1), 4);
  const top = ticks[ticks.length - 1] ?? 1;
  const y = linearScale(0, top, M.t + ph, M.t);
  const d = hot !== null ? data[hot] : undefined;
  return (
    <ChartShell
      title={title}
      table={tableOf(t, title, data)}
      compare={<ComparePanel compare={compare} items={compareOf(t, data, format)} />}
    >
      <div ref={ref} className="relative w-full" style={{ height }}>
        {w > 0 && (
          <svg className="apc-svg block" width={w} height={height} role="group" aria-label={title}>
            {data.some((b) => b.partial) && (
              <defs>
                <Hatch id={hatch} />
              </defs>
            )}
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
                label: labelOf(t, b),
                value: format(b.value),
              });
              return (
                <g key={b.id}>
                  <path
                    d={`M${x0},${y(0)}V${y(0) - h + r}Q${x0},${y(0) - h} ${x0 + r},${y(0) - h}H${x0 + band.width - r}Q${x0 + band.width},${y(0) - h} ${x0 + band.width},${y(0) - h + r}V${y(0)}Z`}
                    fill={b.partial ? `url(#${hatch})` : 'var(--ap-chart-1)'}
                    stroke={b.partial ? 'var(--ap-chart-1)' : undefined}
                    strokeDasharray={b.partial ? '3 2' : undefined}
                    opacity={
                      compare.picked.length
                        ? compare.opacity(b.id)
                        : hot === null || hot === i
                          ? 1
                          : 0.55
                    }
                  />
                  {/* hit target wider than the mark */}
                  <rect
                    x={x0 - (band.step - band.width) / 2}
                    y={M.t}
                    width={band.step}
                    height={ph}
                    fill="transparent"
                    tabIndex={0}
                    {...compare.mark(b.id)}
                    className="apc-focus cursor-pointer"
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
                    <text textAnchor="middle">
                      {(names[i] ?? []).map((line, n) => (
                        <tspan
                          // biome-ignore lint/suspicious/noArrayIndexKey: the lines of one label never reorder
                          key={n}
                          x={x0 + band.width / 2}
                          y={height - bottom + 18 + n * LABEL_LINE_PX}
                        >
                          {line}
                        </tspan>
                      ))}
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
            <div className="font-medium">{labelOf(t, d)}</div>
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
  const compare = useCompare();
  return (
    <ChartShell
      title={title}
      table={tableOf(t, title, data)}
      compare={<ComparePanel compare={compare} items={compareOf(t, data, format)} />}
    >
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {data.map((d) => (
          <li key={d.id} style={{ opacity: compare.opacity(d.id) }}>
            <button
              type="button"
              aria-pressed={compare.has(d.id)}
              aria-label={t('Charts.Bar.Item.Label', {
                label: labelOf(t, d),
                value: format(d.value),
              })}
              onClick={() => compare.toggle(d.id)}
              onKeyDown={(e) => e.key === 'Escape' && compare.clear()}
              className="apc-focus flex w-full cursor-pointer flex-col gap-0.5 rounded border-0 bg-transparent p-0 text-left text-xs hover:bg-[var(--ap-hover)] active:bg-[var(--ap-press)]"
            >
              <span className="flex w-full items-baseline justify-between gap-2 text-[var(--ap-text)]">
                <span>{labelOf(t, d)}</span>
                <span className="tabular-nums text-[var(--ap-text-muted)]">{format(d.value)}</span>
              </span>
              <span
                className="block h-2 rounded-[4px]"
                style={{
                  width: `${(d.value / max) * 100}%`,
                  minWidth: d.value > 0 ? 4 : 0,
                  background: d.partial
                    ? 'repeating-linear-gradient(135deg, var(--ap-chart-1) 0 3px, transparent 3px 6px)'
                    : 'var(--ap-chart-1)',
                  outline: d.partial ? '1px dashed var(--ap-chart-1)' : undefined,
                }}
              />
            </button>
          </li>
        ))}
      </ul>
    </ChartShell>
  );
}
