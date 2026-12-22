/**
 * XYChart.tsx: the workhorse time-series chart: lines, filled areas, or stacked areas.
 *
 * Context: the chart of @blue-design/charts for anything that changes over an ordered axis, such as
 * visits per hour or revenue per month. It sits in ChartShell with a legend and a data table twin.
 * What it implements: XYChart draws one to three kinds of series (line, area or stack) on a nice
 * scale. A crosshair follows the pointer and shows every series at that x. Legend items toggle
 * series on and off. Ctrl or Cmd plus the wheel, pinch, and drag zoom and pan the x window, with
 * arrow keys as well (ZoomPan, zoom.ts). Zoom is limited to the data extent.
 * data.partialFrom marks the period still running: a striped band, a dashed line and hollow points
 * from that index on, and "(in progress)" in the tooltip and table.
 * Gotcha: when zoomable is false the window stays at full extent, and the zoom gestures are off.
 */
// biome-ignore-all lint/a11y: the chart is keyboard driven through ZoomPan (arrows, Enter, Escape)
import { useId, useMemo, useRef, useState } from 'react';
import { ChartShell, Legend, MarkerGlyph } from './ChartShell';
import { useT } from './catalog';
import { ComparePanel, useCompare } from './compare';
import { useResizeObserver } from './hooks';
import { keepInside } from './labelFit';
import { seriesColor } from './palette';
import { partialIndex, splitPartial } from './partial';
import { extent, linearScale, nearestIndex, niceTicks, stack } from './scale';
import type { XYData } from './types';
import { ZoomPan } from './ZoomPan';
import { clamp, panWindow, zoomWindow } from './zoom';

export type XYKind = 'line' | 'area' | 'stack';

const M = { l: 44, r: 12, t: 8, b: 24 };

/** Line, area or stacked area with crosshair tooltip, legend toggles, zoom/pan and a table twin. */
export function XYChart({
  data,
  kind = 'line',
  height = 220,
  zoomable = true,
}: {
  data: XYData;
  kind?: XYKind;
  height?: number;
  zoomable?: boolean;
}) {
  const t = useT();
  const [ref, size] = useResizeObserver<HTMLDivElement>();
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [cursor, setCursor] = useState<number | null>(null);
  const compare = useCompare();
  /** Where the press began, so panning does not also pick a point. */
  const press = useRef<number | null>(null);
  const full = useMemo<[number, number]>(() => extent(data.xs), [data.xs]);
  const [win, setWin] = useState<[number, number]>(full);
  const xLabel = data.xLabel ?? ((x: number) => String(x));
  const yLabel = data.yLabel ?? ((y: number) => String(Math.round(y * 100) / 100));
  const stripeId = `apc-stripes-${useId().replace(/:/g, '')}`;
  const open = partialIndex(data.xs.length, data.partialFrom);
  const xText = (i: number) => {
    const label = xLabel(data.xs[i] ?? 0);
    return open >= 0 && i >= open ? t('Charts.Partial.Label', { label }) : label;
  };

  const shown = data.series.map((s, i) => ({ s, i })).filter(({ s }) => !hidden.has(s.id));
  const w = size.width;
  const pw = Math.max(0, w - M.l - M.r);
  const ph = height - M.t - M.b;
  const x = linearScale(win[0], win[1], M.l, M.l + pw);

  const stacked = kind === 'stack' ? stack(shown.map(({ s }) => s.values)) : null;
  const inWin = data.xs.map((v, i) => [v, i] as const).filter(([v]) => v >= win[0] && v <= win[1]);
  const yVals = inWin.flatMap(([, i]) =>
    stacked
      ? [stacked.reduce((m, st) => Math.max(m, st[i]?.[1] ?? 0), 0)]
      : shown.map(({ s }) => s.values[i] ?? 0),
  );
  const [y0, y1] = extent(yVals);
  const ticks = niceTicks(kind === 'line' ? y0 : Math.min(0, y0), y1, 4);
  const yMin = ticks[0] ?? 0;
  const yMax = ticks[ticks.length - 1] ?? 1;
  const y = linearScale(yMin, yMax, M.t + ph, M.t);
  const xTicks = niceTicks(win[0], win[1], Math.max(2, Math.floor(pw / 90))).filter(
    (t) => t >= win[0] && t <= win[1],
  );

  const split = splitPartial(inWin, ([, i]) => i, open);
  // The band starts halfway between the last final point and the first open one.
  const openX = (() => {
    if (open < 0) return null;
    const at = x(data.xs[open] ?? 0);
    const prev = open > 0 ? x(data.xs[open - 1] ?? 0) : at;
    return Math.max(M.l, (at + prev) / 2);
  })();
  const linePath = (vals: number[], pts = inWin) =>
    pts
      .map(([xv, i], n) => `${n ? 'L' : 'M'}${x(xv).toFixed(1)},${y(vals[i] ?? 0).toFixed(1)}`)
      .join('');
  const areaPath = (lo: Array<[number, number]>) => {
    const top = inWin.map(([xv, i]) => `${x(xv).toFixed(1)},${y(lo[i]?.[1] ?? 0).toFixed(1)}`);
    const bot = [...inWin]
      .reverse()
      .map(([xv, i]) => `${x(xv).toFixed(1)},${y(lo[i]?.[0] ?? 0).toFixed(1)}`);
    return top.length ? `M${top.join('L')}L${bot.join('L')}Z` : '';
  };

  const indexAt = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect();
    return nearestIndex(data.xs, x.invert(clamp(clientX - r.left, M.l, M.l + pw)));
  };
  const setFromPointer = (clientX: number, el: Element) => {
    const idx = indexAt(clientX, el);
    setCursor(idx >= 0 ? idx : null);
  };
  const zoomed = win[0] > full[0] || win[1] < full[1];
  const cx = cursor !== null ? x(data.xs[cursor] ?? 0) : null;
  const tipLeft = cx !== null && cx > w / 2;

  const table = {
    columns: [
      { key: 'x', label: t('Charts.XY.X.Label') },
      ...data.series.map((s) => ({ key: s.id, label: s.name, numeric: true })),
    ],
    rows: data.xs.map((_, i) => ({
      x: xText(i),
      ...Object.fromEntries(data.series.map((s) => [s.id, yLabel(s.values[i] ?? 0)])),
    })),
  };

  return (
    <ChartShell
      title={data.title}
      compare={
        <ComparePanel
          compare={compare}
          items={data.xs.map((_, i) => ({
            id: String(i),
            label: xText(i),
            metrics: shown.map(({ s }) => ({
              name: s.name,
              value: s.values[i] ?? 0,
              format: yLabel,
            })),
          }))}
        />
      }
      table={table}
      legend={
        <Legend
          items={data.series.map((s, i) => ({ id: s.id, name: s.name, color: seriesColor(i) }))}
          hidden={hidden}
          onToggle={(id) =>
            setHidden((h) => {
              const n = new Set(h);
              if (n.has(id)) n.delete(id);
              else if (n.size < data.series.length - 1) n.add(id);
              return n;
            })
          }
        />
      }
    >
      <ZoomPan
        label={t('Charts.XY.Chart.Label', { title: data.title })}
        zoomed={zoomed}
        onKey={(e) => {
          if (zoomed && e.key.startsWith('Arrow')) return false;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            const d = e.key === 'ArrowLeft' ? -1 : 1;
            setCursor((c) =>
              clamp((c ?? (d > 0 ? -1 : data.xs.length)) + d, 0, data.xs.length - 1),
            );
            return true;
          }
          if (cursor !== null && (e.key === 'Enter' || e.key === ' ')) {
            compare.toggle(String(cursor));
            return true;
          }
          if (e.key === 'Escape') {
            compare.clear();
            setCursor(null);
            return true;
          }
          return false;
        }}
        onZoom={(f, ax) => zoomable && setWin((v) => zoomWindow(v, full, ax, f))}
        onPan={(dx) => zoomable && setWin((v) => panWindow(v, full, dx))}
        onReset={() => setWin(full)}
      >
        <div ref={ref} className="relative w-full" style={{ height }}>
          {w > 0 && (
            <svg
              className="apc-svg block"
              width={w}
              height={height}
              role="img"
              aria-label={t('Charts.XY.Summary.Label', {
                title: data.title,
                names: data.series.map((s) => s.name).join(', '),
              })}
              onPointerMove={(e) => setFromPointer(e.clientX, e.currentTarget)}
              onPointerLeave={() => setCursor(null)}
              onPointerDown={(e) => {
                press.current = e.clientX;
              }}
              onClick={(e) => {
                if (press.current !== null && Math.abs(e.clientX - press.current) > 5) return;
                const i = indexAt(e.clientX, e.currentTarget);
                if (i >= 0) compare.toggle(String(i));
              }}
            >
              <defs>
                <clipPath id={`clip-${data.title.replace(/\W/g, '')}`}>
                  <rect x={M.l} y={M.t} width={pw} height={ph} />
                </clipPath>
                <pattern
                  id={stripeId}
                  width={9}
                  height={9}
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(45)"
                >
                  <line className="apc-stripe" x1={0} y1={0} x2={0} y2={9} />
                </pattern>
              </defs>
              {openX !== null && openX < M.l + pw && (
                <rect
                  x={openX}
                  y={M.t}
                  width={M.l + pw - openX}
                  height={ph}
                  fill={`url(#${stripeId})`}
                />
              )}
              {ticks.map((t) => (
                <g key={t}>
                  <line className="apc-grid" x1={M.l} x2={M.l + pw} y1={y(t)} y2={y(t)} />
                  <text x={M.l - 6} y={y(t) + 4} textAnchor="end">
                    {yLabel(t)}
                  </text>
                </g>
              ))}
              <line className="apc-axis" x1={M.l} x2={M.l + pw} y1={y(yMin)} y2={y(yMin)} />
              {xTicks.map((t) => (
                <text key={t} x={keepInside(x(t), xLabel(t), w)} y={height - 6} textAnchor="middle">
                  {xLabel(t)}
                </text>
              ))}
              <g clipPath={`url(#clip-${data.title.replace(/\W/g, '')})`}>
                {shown.map(({ s, i }, n) =>
                  kind === 'line' ? (
                    <g key={s.id}>
                      <path
                        d={linePath(s.values, split.done)}
                        fill="none"
                        stroke={seriesColor(i)}
                        strokeWidth={2}
                        strokeLinejoin="round"
                      />
                      {split.open.length > 0 && (
                        <path
                          d={linePath(s.values, split.open)}
                          fill="none"
                          stroke={seriesColor(i)}
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          strokeLinejoin="round"
                        />
                      )}
                      {split.open
                        .filter(([, idx]) => idx >= open)
                        .map(([xv, idx]) => (
                          <circle
                            key={idx}
                            cx={x(xv)}
                            cy={y(s.values[idx] ?? 0)}
                            r={3.5}
                            fill="var(--ap-surface)"
                            stroke={seriesColor(i)}
                            strokeWidth={2}
                          />
                        ))}
                    </g>
                  ) : (
                    <path
                      key={s.id}
                      d={areaPath(
                        kind === 'stack'
                          ? (stacked?.[n] ?? [])
                          : s.values.map((v) => [0, v] as [number, number]),
                      )}
                      fill={seriesColor(i)}
                      fillOpacity={kind === 'area' ? 0.28 : 1}
                      stroke={kind === 'area' ? seriesColor(i) : 'var(--ap-chart-gap)'}
                      strokeWidth={kind === 'area' ? 2 : 2}
                    />
                  ),
                )}
              </g>
              {kind === 'area' &&
                shown.map(({ s, i }) =>
                  split.open
                    .filter(([, idx]) => idx >= open)
                    .map(([xv, idx]) => (
                      <circle
                        key={`${s.id}-${idx}`}
                        cx={x(xv)}
                        cy={y(s.values[idx] ?? 0)}
                        r={3.5}
                        fill="var(--ap-surface)"
                        stroke={seriesColor(i)}
                        strokeWidth={2}
                      />
                    )),
                )}
              {compare.picked.map((id, n) => {
                const at = data.xs[Number(id)];
                if (at === undefined || at < win[0] || at > win[1]) return null;
                return (
                  <g key={id} pointerEvents="none">
                    <line
                      x1={x(at)}
                      x2={x(at)}
                      y1={M.t}
                      y2={M.t + ph}
                      stroke="var(--ap-text)"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                    <text x={x(at) + 4} y={M.t + 10} fontWeight={600}>
                      {n + 1}
                    </text>
                  </g>
                );
              })}
              {cx !== null && cursor !== null && (
                <g pointerEvents="none">
                  <line className="apc-axis" x1={cx} x2={cx} y1={M.t} y2={M.t + ph} />
                  {shown.map(({ s, i }, n) => {
                    const yy = stacked ? (stacked[n]?.[cursor]?.[1] ?? 0) : (s.values[cursor] ?? 0);
                    return (
                      <circle
                        key={s.id}
                        cx={cx}
                        cy={y(yy)}
                        r={4}
                        fill={seriesColor(i)}
                        stroke="var(--ap-surface)"
                        strokeWidth={2}
                      />
                    );
                  })}
                </g>
              )}
            </svg>
          )}
          {cursor !== null && cx !== null && (
            <div
              className="apc-tip"
              role="status"
              style={{
                top: M.t,
                left: tipLeft ? undefined : cx + 10,
                right: tipLeft ? w - cx + 10 : undefined,
              }}
            >
              <div className="mb-1 font-medium">{xText(cursor)}</div>
              {shown.map(({ s, i }) => (
                <div key={s.id} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <MarkerGlyph index={i} color={seriesColor(i)} size={8} />
                    {s.name}
                  </span>
                  <span className="tabular-nums">{yLabel(s.values[cursor] ?? 0)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </ZoomPan>
    </ChartShell>
  );
}
