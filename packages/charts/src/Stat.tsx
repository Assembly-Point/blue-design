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
 * Gotcha: a sparkline is decorative, so always pair it with a text value for screen readers.
 */
import { AlertTriangle, CheckCircle2, OctagonAlert } from 'lucide-react';
import { type ChartsMsgKey, useT } from './catalog';
import { extent, linearScale } from './scale';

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

const LEVEL = {
  good: { color: 'var(--ap-ok)', labelKey: 'Charts.Stat.Good.Label', Icon: CheckCircle2 },
  warn: { color: 'var(--ap-warn)', labelKey: 'Charts.Stat.Warn.Label', Icon: AlertTriangle },
  bad: { color: 'var(--ap-danger)', labelKey: 'Charts.Stat.Bad.Label', Icon: OctagonAlert },
} as const satisfies Record<Level, { color: string; labelKey: ChartsMsgKey; Icon: unknown }>;

/** 2px line, end dot with a surface ring, no axes. Decorative: pair it with a text value. */
export function Sparkline({
  values,
  width = 96,
  height = 28,
  area = false,
  label,
}: {
  values: number[];
  width?: number;
  height?: number;
  area?: boolean;
  label?: string;
}) {
  const pts = sparkPoints(values, width, height, 3);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('');
  const end = pts[pts.length - 1];
  return (
    <svg
      width={width}
      height={height}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className="block shrink-0"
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
    </svg>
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
}: {
  label: string;
  value: string | number;
  unit?: string;
  /** Percent change versus the previous period. */
  delta?: number;
  deltaGoodWhen?: 'up' | 'down';
  trend?: number[];
}) {
  const t = useT();
  const good = delta === undefined ? null : delta >= 0 === (deltaGoodWhen === 'up');
  return (
    <div className="flex min-w-[8rem] flex-col gap-1 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-3">
      <span className="text-xs text-[var(--ap-text-muted)]">{label}</span>
      <div className="flex items-end justify-between gap-2">
        <span className="text-2xl font-semibold leading-none tabular-nums text-[var(--ap-text)]">
          {value}
          {unit && (
            <span className="ml-0.5 text-sm font-normal text-[var(--ap-text-muted)]">{unit}</span>
          )}
        </span>
        {trend && <Sparkline values={trend} />}
      </div>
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
