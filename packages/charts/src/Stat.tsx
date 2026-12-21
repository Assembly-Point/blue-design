/**
 * Stat.tsx: the small "headline" pieces of a dashboard: stat tiles, sparklines and meters.
 *
 * Context: dashboards in Blue Design apps show a few key numbers before any detailed chart. These
 * components of @blue-design/charts are the ones used for that top row.
 * What it implements: StatTile (a big number with a delta and an optional sparkline), Sparkline
 * (a tiny trend line with no axes, meant to sit next to a text value), Meter (a bar against
 * warning and critical thresholds), and levelFor (the rule that turns a value into good, warn or
 * bad). sparkPoints does the geometry for the sparkline.
 * Why an icon and a label too: status is never shown by colour alone. Each level also has an icon
 * and a word (OK, Warning, Critical).
 * Hover info: a sparkline answers pointer, touch and keyboard: a vertical line, a dot on the
 * line and the value (sparkIndexAt maps the pointer to the nearest point).
 * Gotcha: it still carries only the trend, so pair it with a text value for screen readers.
 */
import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { useState } from 'react';
import { type ChartsMsgKey, useT } from './catalog';
import { extent, formatCompact, linearScale } from './scale';

/** Points for a sparkline polyline in a w x h box with `pad` px inset. */
export function sparkPoints(
  values: number[],
  w: number,
  h: number,
  pad = 2,
): Array<[number, number]> {
  if (values.length === 0) return [];
  const [lo, hi] = extent(values);
  const x = linearScale(0, Math.max(1, values.length - 1), pad, w - pad);
  const y = linearScale(lo, hi === lo ? lo + 1 : hi, h - pad, pad);
  return values.map((v, i) => [x(i), y(v)]);
}

export type Level = 'good' | 'warn' | 'bad';

/** Level for a value where higher is worse, given warn and bad thresholds. */
export function levelFor(v: number, warn: number, bad: number): Level {
  return v >= bad ? 'bad' : v >= warn ? 'warn' : 'good';
}

/** Colour, word and icon of each level; shared by Meter and ScoreRing. */
export const LEVEL = {
  good: { color: 'var(--ap-ok)', labelKey: 'Charts.Stat.Good.Label', Icon: CheckCircle2 },
  warn: { color: 'var(--ap-warn)', labelKey: 'Charts.Stat.Warn.Label', Icon: AlertTriangle },
  bad: { color: 'var(--ap-danger)', labelKey: 'Charts.Stat.Bad.Label', Icon: OctagonAlert },
} as const satisfies Record<Level, { color: string; labelKey: ChartsMsgKey; Icon: unknown }>;

/** Index of the sparkline point nearest to a pointer x (px from the svg's left edge). Pure. */
export function sparkIndexAt(px: number, width: number, count: number, pad = 3): number {
  if (count <= 0) return -1;
  if (count === 1) return 0;
  const t = (px - pad) / Math.max(1, width - pad * 2);
  return Math.max(0, Math.min(count - 1, Math.round(t * (count - 1))));
}

/**
 * 2px line, end dot with a surface ring, no axes. Hover, touch or focus shows a vertical line, a
 * dot on the line and the value; arrow keys move it. `labels` names each point (a date, say).
 */
export function Sparkline({
  values,
  width = 96,
  height = 28,
  area = false,
  label,
  format = formatCompact,
  labels,
}: {
  values: number[];
  width?: number;
  height?: number;
  area?: boolean;
  label?: string;
  format?: (v: number) => string;
  labels?: string[];
}) {
  const t = useT();
  const [cursor, setCursor] = useState<number | null>(null);
  const pts = sparkPoints(values, width, height, 3);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const end = pts[pts.length - 1];
  const at = cursor !== null ? pts[cursor] : undefined;
  const value = cursor !== null ? (values[cursor] ?? 0) : 0;
  const move = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect();
    const px = ((clientX - r.left) / Math.max(1, r.width)) * width;
    const i = sparkIndexAt(px, width, values.length);
    setCursor(i >= 0 ? i : null);
  };
  return (
    <div className="relative shrink-0" style={{ width, height }}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={label ?? t('Charts.Spark.Label', { count: values.length })}
        tabIndex={values.length > 1 ? 0 : undefined}
        className="apc-focus block touch-none"
        onPointerMove={(e) => move(e.clientX, e.currentTarget)}
        onPointerDown={(e) => move(e.clientX, e.currentTarget)}
        onPointerLeave={() => setCursor(null)}
        onBlur={() => setCursor(null)}
        onKeyDown={(e) => {
          const last = values.length - 1;
          const next =
            e.key === 'ArrowLeft'
              ? Math.max(0, (cursor ?? last + 1) - 1)
              : e.key === 'ArrowRight'
                ? Math.min(last, (cursor ?? -1) + 1)
                : e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? last
                    : null;
          if (e.key === 'Escape') setCursor(null);
          if (next === null) return;
          e.preventDefault();
          setCursor(next);
        }}
      >
        {area && pts.length > 1 && (
          <path
            d={`${d}L${width - 3},${height}L3,${height}Z`}
            fill="var(--ap-chart-1)"
            fillOpacity={0.18}
          />
        )}
        <path d={d} fill="none" stroke="var(--ap-chart-1)" strokeWidth={2} strokeLinejoin="round" />
        {end && (
          <circle
            cx={end[0]}
            cy={end[1]}
            r={3}
            fill="var(--ap-chart-1)"
            stroke="var(--ap-surface)"
            strokeWidth={2}
          />
        )}
        {at && (
          <g pointerEvents="none">
            <line className="apc-axis" x1={at[0]} x2={at[0]} y1={0} y2={height} />
            <circle
              cx={at[0]}
              cy={at[1]}
              r={4}
              fill="var(--ap-chart-1)"
              stroke="var(--ap-surface)"
              strokeWidth={2}
            />
          </g>
        )}
      </svg>
      {at && cursor !== null && (
        <div
          className="apc-tip whitespace-nowrap tabular-nums"
          role="status"
          aria-label={t('Charts.Spark.Point.Label', {
            index: cursor + 1,
            count: values.length,
            value: format(value),
          })}
          style={{
            minWidth: 0,
            padding: '2px 6px',
            bottom: height + 4,
            left: at[0] > width / 2 ? undefined : at[0] - 8,
            right: at[0] > width / 2 ? width - at[0] - 8 : undefined,
          }}
        >
          {labels?.[cursor] && <div className="text-[var(--ap-text-muted)]">{labels[cursor]}</div>}
          <div className="font-medium">{format(value)}</div>
        </div>
      )}
    </div>
  );
}

/** Headline number with optional delta and sparkline. Delta never relies on colour alone. */
export function StatTile({
  label,
  value,
  unit,
  delta,
  deltaGoodWhen = 'up',
  trend,
  note,
}: {
  label: string;
  value: string | number;
  unit?: string;
  /** Percent change versus the previous period. */
  delta?: number;
  deltaGoodWhen?: 'up' | 'down';
  trend?: number[];
  /** A short line under the value, for a detail that is not a trend (for example "4 in progress"). */
  note?: string;
}) {
  const t = useT();
  const good = delta === undefined ? null : delta >= 0 === (deltaGoodWhen === 'up');
  return (
    <div className="flex min-w-[8rem] flex-col gap-1 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3">
      <span className="text-xs text-[var(--ap-text-muted)]">{label}</span>
      {/* flex-wrap: in a narrow cell the sparkline drops under the value instead of overflowing. */}
      <div className="flex flex-wrap items-end justify-between gap-x-2 gap-y-1.5">
        <span className="text-2xl font-semibold leading-none tabular-nums text-[var(--ap-text)]">
          {value}
          {unit && (
            <span className="ml-0.5 text-sm font-normal text-[var(--ap-text-muted)]">{unit}</span>
          )}
        </span>
        {trend && <Sparkline values={trend} />}
      </div>
      {note && <span className="text-xs text-[var(--ap-text-muted)]">{note}</span>}
      {delta !== undefined && (
        <span
          className="text-xs tabular-nums"
          style={{ color: good ? 'var(--ap-ok)' : 'var(--ap-danger)' }}
        >
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}%
          <span className="sr-only">
            {' '}
            {good ? t('Charts.Stat.Delta.Better') : t('Charts.Stat.Delta.Worse')}
          </span>
        </span>
      )}
    </div>
  );
}

/** Horizontal meter with a text value and a status icon (colour is never the only cue). */
export function Meter({
  label,
  value,
  max = 100,
  warn,
  bad,
  format = (v: number) => String(Math.round(v)),
}: {
  label: string;
  value: number;
  max?: number;
  warn?: number;
  bad?: number;
  format?: (v: number) => string;
}) {
  const t = useT();
  const level = warn !== undefined && bad !== undefined ? levelFor(value, warn, bad) : null;
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0)) * 100;
  const L = level ? LEVEL[level] : null;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[var(--ap-text)]">{label}</span>
        <span className="inline-flex items-center gap-1 tabular-nums text-[var(--ap-text-muted)]">
          {L && <L.Icon size={12} aria-hidden="true" style={{ color: L.color }} />}
          {format(value)}
          {L && <span className="sr-only"> {t(L.labelKey)}</span>}
        </span>
      </div>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-[4px] bg-[var(--ap-border)]">
        <div
          className="h-full rounded-[4px]"
          style={{ width: `${pct}%`, background: L ? L.color : 'var(--ap-chart-1)' }}
        />
      </div>
      <meter className="sr-only" min={0} max={max} value={value} aria-label={label}>
        {format(value)}
      </meter>
    </div>
  );
}
