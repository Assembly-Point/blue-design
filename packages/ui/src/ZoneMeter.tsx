/**
 * ZoneMeter.tsx: a live reading on a scale, with the good and warning ranges painted behind it.
 *
 * Where it lives: packages/ui. Use it for a number that is good only inside a range (a sharpness
 * score, a temperature, a latency, a battery cell), next to the work that moves it. For a job that
 * only goes from 0 to done, use Progress.
 *
 * What it does: a marker slides along a track. The good range is green, the warning range amber,
 * and the rest of the track is red. startedAt leaves a faint tick where the reading began, so you
 * see how far it moved. The level is also written as an icon and as the aria-valuetext, never by
 * colour alone.
 *
 * Worth knowing: label and valueText are required and are shown, translated by the app (valueText
 * is the formatted number with its unit, for example "0,82 px"). With no good or warn range the
 * meter is neutral: it shows the position and nothing judges it. The marker only changes position
 * and colour, and it does not glide with reduced motion.
 */
import { Check, CircleX, TriangleAlert } from 'lucide-react';
import { useUiT } from './catalog';
import { cn } from './cn';
import {
  hasMoved,
  type MeterLevel,
  meterLevelOf,
  positionOf,
  type ZoneRange,
  zoneBox,
} from './zone-meter-model';

export interface ZoneMeterProps {
  /** Visible name of the reading, in the current language. */
  label: string;
  value: number;
  /** The formatted value with its unit, shown at the right and read by screen readers. */
  valueText: string;
  min?: number;
  max?: number;
  /** Range that counts as good (inclusive). */
  good?: ZoneRange;
  /** Wider range that counts as a warning. Outside both ranges the level is bad. */
  warn?: ZoneRange;
  /** Where the reading began. Shown as a faint tick once the value has moved away from it. */
  startedAt?: number;
  className?: string;
}

const LEVEL_TEXT_KEY = {
  good: 'Ui.ZoneMeter.Good.Label',
  warn: 'Ui.ZoneMeter.Warn.Label',
  bad: 'Ui.ZoneMeter.Bad.Label',
} as const;

const LEVEL_ICON = { good: Check, warn: TriangleAlert, bad: CircleX } as const;

const LEVEL_INK: Record<MeterLevel, string> = {
  good: 'text-[color:var(--ap-ok)]',
  warn: 'text-[color:var(--ap-warn)]',
  bad: 'text-[color:var(--ap-danger)]',
  neutral: 'text-mute',
};

const LEVEL_MARKER: Record<MeterLevel, string> = {
  good: 'bg-[var(--ap-ok)]',
  warn: 'bg-[var(--ap-warn)]',
  bad: 'bg-[var(--ap-danger)]',
  neutral: 'bg-[var(--ap-text)]',
};

export function ZoneMeter({
  label,
  value,
  valueText,
  min = 0,
  max = 100,
  good,
  warn,
  startedAt,
  className,
}: ZoneMeterProps) {
  const t = useUiT();
  const level = meterLevelOf(value, good, warn);
  const judged = level !== 'neutral';
  const goodBox = zoneBox(good, min, max);
  const warnBox = zoneBox(warn, min, max);
  const moved = hasMoved(startedAt, value, min, max);
  const levelText = judged ? t(LEVEL_TEXT_KEY[level]) : '';
  const Icon = judged ? LEVEL_ICON[level] : null;

  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] items-center gap-3 text-sm',
        className,
      )}
    >
      <span className="truncate">{label}</span>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.max(min, Math.min(max, value))}
        aria-valuetext={judged ? `${valueText}, ${levelText}` : valueText}
        data-level={level}
        className={cn(
          'relative h-2 rounded-full border-[length:var(--ap-border-width)] border-[color:var(--ap-border)]',
          judged
            ? 'bg-[color-mix(in_oklab,var(--ap-danger)_22%,transparent)]'
            : 'bg-[var(--ap-surface)]',
        )}
      >
        <div className="absolute inset-0 overflow-hidden rounded-full">
          {warnBox ? (
            <i
              className="absolute top-0 bottom-0 bg-[color-mix(in_oklab,var(--ap-warn)_45%,transparent)]"
              style={{ left: `${warnBox.left}%`, width: `${warnBox.width}%` }}
            />
          ) : null}
          {goodBox ? (
            <i
              className="absolute top-0 bottom-0 bg-[color-mix(in_oklab,var(--ap-ok)_50%,transparent)]"
              style={{ left: `${goodBox.left}%`, width: `${goodBox.width}%` }}
            />
          ) : null}
        </div>
        {moved && startedAt !== undefined ? (
          <span
            aria-hidden="true"
            data-part="started"
            className="absolute -top-0.5 -bottom-0.5 w-px bg-[var(--ap-text-muted)] opacity-70"
            style={{ left: `${positionOf(startedAt, min, max)}%` }}
          />
        ) : null}
        <span
          aria-hidden="true"
          data-part="marker"
          className={cn(
            'absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 rounded-[1px] transition-[left] duration-500 motion-reduce:transition-none',
            LEVEL_MARKER[level],
          )}
          style={{ left: `${positionOf(value, min, max)}%` }}
        />
      </div>
      <b
        className={cn('inline-flex items-center gap-1 font-medium tabular-nums', LEVEL_INK[level])}
      >
        {Icon ? <Icon aria-hidden="true" className="size-3.5 shrink-0" /> : null}
        <span>{valueText}</span>
      </b>
    </div>
  );
}
