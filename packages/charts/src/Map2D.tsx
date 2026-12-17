// biome-ignore-all lint/a11y: SVG regions carry explicit roles, labels and keyboard handlers
import { useMemo, useState } from 'react';
import { ChartShell } from './ChartShell';
import { type MapRegion, projectRegions } from './map2dModel';
import { heatColor } from './palette';

/**
 * Flat choropleth: each region is filled by its value (theme colour scale), with a table fallback.
 * Regions are focusable with the keyboard; hover or focus shows the name and value.
 * Pass the data in (no network). Shapes are plain [lon, lat] rings.
 */
export function Map2D({
  title,
  regions,
  unit = '',
  width = 600,
  height = 400,
}: {
  title: string;
  regions: MapRegion[];
  unit?: string;
  width?: number;
  height?: number;
}) {
  const shapes = useMemo(() => projectRegions(regions, width, height), [regions, width, height]);
  const [hot, setHot] = useState<string | null>(null);
  const current = shapes.find((s) => s.id === hot);

  return (
    <ChartShell
      title={title}
      table={{
        columns: [
          { key: 'name', label: 'Region' },
          { key: 'value', label: 'Value', numeric: true },
        ],
        rows: regions.map((r) => ({ name: r.name, value: `${r.value}${unit}` })),
      }}
    >
      <div className="relative">
        <svg
          className="apc-svg block w-full"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
        >
          {shapes.map((s) => (
            <path
              key={s.id}
              d={s.d}
              fillRule="evenodd"
              fill={heatColor(0.15 + s.t * 0.85)}
              stroke={hot === s.id ? 'var(--ap-text)' : 'var(--ap-border)'}
              strokeWidth={hot === s.id ? 2 : 1}
              tabIndex={0}
              aria-label={`${s.name}: ${s.value}${unit}`}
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
