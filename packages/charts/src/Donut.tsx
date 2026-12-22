/**
 * Donut.tsx: a ring chart that shows parts of a whole, with the total in the centre.
 *
 * Context: one of the charts of @blue-design/charts, wrapped in ChartShell (title, legend, table twin).
 * Linked highlight: the slice under the pointer or focus is the active id; the other slices and the
 * other legend entries dim, and pointing at a legend entry highlights its slice the same way.
 * Use it for shares such as "where the time went"; for trends use XYChart, for comparisons BarChart.
 * What it implements: Donut draws one SVG arc per value, coloured by series slot, and shows the
 * slice under the pointer or focus in the centre. The half option draws a gauge-style semicircle
 * for compact cards. sliceAngles is the pure part: it turns values into angles, ignores zero and
 * negative values, and keeps a small gap between slices.
 * Gotcha: when every value is zero, sliceAngles returns empty arcs, so the ring is blank by design.
 */
// biome-ignore-all lint/a11y: SVG marks carry explicit roles, labels and keyboard handlers
import { useState } from 'react';
import { ChartShell, LEGEND_DIM, Legend } from './ChartShell';
import { useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { seriesColor } from './palette';
import { arcPath } from './scale';
import type { Datum } from './types';

/** Slice angles for values; zero and negative values get no angle. Pure, so testable. */
export function sliceAngles(values: number[], gap = 0.02): Array<[number, number]> {
  const total = values.reduce((a, v) => a + Math.max(0, v), 0);
  let a = 0;
  return values.map((v) => {
    if (total <= 0 || v <= 0) return [a, a];
    const span = (v / total) * Math.PI * 2;
    const g = Math.min(gap, span / 4);
    const out: [number, number] = [a + g, a + span - g];
    a += span;
    return out;
  });
}

/** Donut with a centre total and hoverable slices. `half` draws a gauge-style semicircle. */
export function Donut({
  title,
  data,
  half = false,
  size = 180,
}: {
  title: string;
  data: Datum[];
  half?: boolean;
  size?: number;
}) {
  const t = useT();
  const [hot, setHot] = useState<string | null>(null);
  const compare = useCompare();
  const total = data.reduce((a, d) => a + d.value, 0);
  const R = size / 2 - 4;
  const r = R * 0.62;
  const angles = sliceAngles(data.map((d) => d.value));
  const k = half ? 0.5 : 1; // the half variant squeezes the full turn into a top semicircle
  const off = half ? -Math.PI / 2 : 0;
  const shown = hot ? data.find((d) => d.id === hot) : undefined;
  return (
    <ChartShell
      title={title}
      compare={
        <ComparePanel
          compare={compare}
          items={data.map((d) => ({
            id: d.id,
            label: d.label,
            metrics: [{ name: t('Charts.Donut.Value.Label'), value: d.value }],
          }))}
        />
      }
      legend={
        <Legend
          items={data.map((d, i) => ({ id: d.id, name: d.label, color: seriesColor(i) }))}
          active={hot}
          onActive={setHot}
        />
      }
      table={{
        columns: [
          { key: 'label', label: title },
          { key: 'value', label: t('Charts.Donut.Value.Label'), numeric: true },
          { key: 'share', label: t('Charts.Donut.Share.Label'), numeric: true },
        ],
        rows: data.map((d) => ({
          label: d.label,
          value: d.value,
          share: `${total ? Math.round((d.value / total) * 100) : 0}%`,
        })),
      }}
    >
      <svg
        className="apc-svg mx-auto block"
        width={size}
        height={half ? size / 2 + 8 : size}
        role="group"
        aria-label={t('Charts.Donut.Summary.Label', {
          title,
          values: data.map((d) => `${d.label} ${d.value}`).join(', '),
        })}
      >
        {data.map((d, i) => {
          const [a0, a1] = angles[i] ?? [0, 0];
          if (a1 <= a0) return null;
          return (
            <path
              key={d.id}
              d={arcPath(size / 2, size / 2, r, R, a0 * k + off, a1 * k + off)}
              fill={seriesColor(i)}
              opacity={hot && hot !== d.id ? LEGEND_DIM : compare.opacity(d.id)}
              tabIndex={0}
              className="apc-focus cursor-pointer transition-opacity duration-150 motion-reduce:transition-none"
              {...compare.mark(d.id)}
              aria-label={t('Charts.Donut.Slice.Label', { label: d.label, value: d.value })}
              onPointerEnter={() => setHot(d.id)}
              onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(d.id)}
              onBlur={() => setHot(null)}
            />
          );
        })}
        <text
          className="apc-ink"
          x={size / 2}
          y={half ? size / 2 - 6 : size / 2 + 2}
          textAnchor="middle"
          style={{ fontSize: 20, fontWeight: 600 }}
        >
          {shown ? shown.value : total}
        </text>
        <text x={size / 2} y={half ? size / 2 + 8 : size / 2 + 18} textAnchor="middle">
          {shown ? shown.label : t('Charts.Donut.Total.Label')}
        </text>
      </svg>
    </ChartShell>
  );
}
