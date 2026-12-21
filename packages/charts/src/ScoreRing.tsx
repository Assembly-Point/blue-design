/**
 * ScoreRing.tsx: one score from 0 to max drawn as a ring, with the number in the middle.
 *
 * Context: @blue-design/charts. It came from the search-quality page of Website Health, whose verdict
 * card shows a big ring that fills to the score and turns green, amber or red. Donut shows parts of a
 * whole and Meter is a thin bar; this is the single headline score for a card or a page header.
 * What it implements: ringGeometry (pure: circle length and the hidden part for a value) and
 * scoreLevelFor (the rule for a score where higher is better, the mirror of levelFor), then ScoreRing.
 * Why an icon and a word too: the level is never shown by colour alone (same rule as Meter).
 * Motion: the ring fills once on mount; with reduced motion it simply appears full (see charts.css).
 * Gotcha: leave `children` out for a plain score; pass it for a short caption under the number.
 */
import { type ReactNode, useId } from 'react';
import { useT } from './catalog';
import { LEVEL, type Level } from './Stat';

/** Stroke width, in svg units, of the 100 x 100 viewBox. */
const STROKE = 9;
const RADIUS = 50 - STROKE / 2;

/** Circle length and the part of it left empty for `value` out of `max`. Pure, clamps to 0..max. */
export function ringGeometry(
  value: number,
  max = 100,
  radius = RADIUS,
): { circumference: number; offset: number; fraction: number } {
  const circumference = 2 * Math.PI * radius;
  const fraction = max > 0 && Number.isFinite(value) ? Math.max(0, Math.min(1, value / max)) : 0;
  return { circumference, offset: circumference * (1 - fraction), fraction };
}

/** Level for a score where higher is better: at or above goodAt is good, at or above warnAt is warn. */
export function scoreLevelFor(score: number, goodAt: number, warnAt: number): Level {
  return score >= goodAt ? 'good' : score >= warnAt ? 'warn' : 'bad';
}

export function ScoreRing({
  label,
  value,
  max = 100,
  goodAt = 0.8 * max,
  warnAt = 0.5 * max,
  size = 150,
  format = (v: number) => String(Math.round(v)),
  children,
}: {
  /** Accessible name and visible caption, for example "Search quality". */
  label: string;
  value: number;
  max?: number;
  /** A score at or above this is good. Default 80% of max. */
  goodAt?: number;
  /** A score at or above this (and below goodAt) is a warning. Default 50% of max. */
  warnAt?: number;
  size?: number;
  format?: (v: number) => string;
  children?: ReactNode;
}) {
  const t = useT();
  const id = useId();
  const level = scoreLevelFor(value, goodAt, warnAt);
  const L = LEVEL[level];
  const { circumference, offset } = ringGeometry(value, max);
  return (
    <figure
      className="m-0 inline-flex flex-col items-center gap-2"
      aria-labelledby={`${id}-cap`}
      style={{ width: size }}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          aria-hidden="true"
          className="-rotate-90"
        >
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--ap-border)"
            strokeWidth={STROKE}
          />
          <circle
            className="apc-ring-fill"
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke={L.color}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ ['--apc-ring-from' as string]: circumference }}
          />
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <span
            className="text-3xl font-semibold leading-none tabular-nums text-[var(--ap-text)]"
            style={{ fontSize: size * 0.3 }}
          >
            {format(value)}
          </span>
          <span className="mt-1 inline-flex items-center justify-center gap-1 text-xs text-[var(--ap-text-muted)]">
            <L.Icon size={12} aria-hidden="true" style={{ color: L.color }} />
            {t(L.labelKey)}
          </span>
        </div>
      </div>
      <figcaption id={`${id}-cap`} className="text-sm text-[var(--ap-text)]">
        {label}
        <span className="sr-only">
          {' '}
          {format(value)} / {format(max)}
        </span>
      </figcaption>
      <meter className="sr-only" min={0} max={max} value={value} aria-label={label}>
        {format(value)}
      </meter>
      {children && (
        <div className="text-center text-xs text-[var(--ap-text-muted)]">{children}</div>
      )}
    </figure>
  );
}
