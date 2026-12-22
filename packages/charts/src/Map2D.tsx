/**
 * Map2D.tsx: a flat choropleth, a map where each region is shaded by its value.
 *
 * Context: a chart of @blue-design/charts for data that belongs to places (a region, a province, a
 * district). The app supplies the outlines and the values; this component never fetches anything,
 * so it works offline and in tests.
 * What it implements: Map2D projects the regions into an SVG box (map2dModel.ts), fills each one
 * with a heat colour from its value, and shows the name and value on hover or focus. Regions are
 * focusable, and the table twin comes from ChartShell.
 * Gotcha: rings are plain [longitude, latitude] pairs. The first ring is the outline and the rest
 * are holes, drawn with the even-odd rule.
 */
// biome-ignore-all lint/a11y: SVG regions carry explicit roles, labels and keyboard handlers
import { useMemo, useState } from 'react';
import { ChartShell } from './ChartShell';
import { useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { type MapRegion, projectRegions } from './map2dModel';
import { heatColor } from './palette';

/**
 * Flat choropleth: each region is filled by its value (theme colour scale), with a table fallback.
 * Regions are focusable with the keyboard; hover or focus shows the name and value.
 * Pass the data in (no network). Shapes are plain [lon, lat] rings.
 */
/** Table column titles. Optional: without them the catalog text in the page language is used. */
export interface Map2DLabels {
  region: string;
  value: string;
}

export function Map2D({
  title,
  regions,
  unit = '',
  width = 600,
  height = 400,
  labels,
}: {
  title: string;
  regions: MapRegion[];
  unit?: string;
  width?: number;
  height?: number;
  labels?: Map2DLabels;
}) {
  const t = useT();
  const columnLabels = labels ?? {
    region: t('Charts.Map.Region.Label'),
    value: t('Charts.Map.Value.Label'),
  };
  const shapes = useMemo(() => projectRegions(regions, width, height), [regions, width, height]);
  const [hot, setHot] = useState<string | null>(null);
  const compare = useCompare();
  const current = shapes.find((s) => s.id === hot);

  return (
    <ChartShell
      title={title}
      compare={
        <ComparePanel
          compare={compare}
          items={regions.map((r) => ({
            id: r.id,
            label: r.name,
            metrics: [{ name: columnLabels.value, value: r.value, format: (v) => `${v}${unit}` }],
          }))}
        />
      }
      table={{
        columns: [
          { key: 'name', label: columnLabels.region },
          { key: 'value', label: columnLabels.value, numeric: true },
        ],
        rows: regions.map((r) => ({ name: r.name, value: `${r.value}${unit}` })),
      }}
    >
      <div className="relative">
        <svg
          className="apc-svg block w-full"
          viewBox={`0 0 ${width} ${height}`}
          role="group"
          aria-label={title}
        >
          {shapes.map((s) => (
            <path
              key={s.id}
              d={s.d}
              fillRule="evenodd"
              fill={heatColor(0.15 + s.t * 0.85)}
              stroke={hot === s.id || compare.has(s.id) ? 'var(--ap-text)' : 'var(--ap-border)'}
              strokeWidth={hot === s.id || compare.has(s.id) ? 2 : 1}
              opacity={compare.opacity(s.id)}
              tabIndex={0}
              {...compare.mark(s.id)}
              aria-label={t('Charts.Map.Area.Label', { name: s.name, value: s.value, unit })}
              onPointerEnter={() => setHot(s.id)}
              onPointerLeave={() => setHot(null)}
              onFocus={() => setHot(s.id)}
              onBlur={() => setHot(null)}
              className="apc-focus cursor-pointer"
            />
          ))}
        </svg>
        {current && (
          <div role="status" className="apc-tip" style={{ top: 0, marginTop: 0 }}>
            <div className="font-medium">{current.name}</div>
            <div className="tabular-nums">
              {current.value}
              {unit}
            </div>
          </div>
        )}
      </div>
    </ChartShell>
  );
}
