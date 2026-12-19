/**
 * RangeSlider.tsx: a slider with two thumbs that picks a low and a high value (a price band, a date
 * window, a size range).
 *
 * Where it lives: packages/ui, next to Slider (one value). Imported from @blue-design/ui.
 *
 * What it gives you: a label, an optional icon, the chosen band printed at the end, and two native
 * range inputs laid over one track. It is controlled: pass value=[low, high] and onChange.
 * minLabel and maxLabel name each thumb for screen readers ("Lowest price", "Highest price");
 * there are no built-in strings so the caller translates them.
 *
 * Worth knowing: the thumbs are real <input type="range">, so arrows, Home, End, PageUp and
 * PageDown work as in Slider. A thumb stops at the other one (minus minGap) instead of pushing it.
 */
import { type ReactNode, useId } from 'react';
import { cn } from './cn';
import { moveRangeEnd, normalizeRange, type RangeValue } from './rangeMath';
import { sliderPercent } from './sliderMath';

export interface RangeSliderProps {
  label: string;
  /** Screen-reader name of the low thumb, for example "Lowest price". */
  minLabel: string;
  /** Screen-reader name of the high thumb, for example "Highest price". */
  maxLabel: string;
  value: RangeValue;
  onChange: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Smallest distance kept between the two thumbs. */
  minGap?: number;
  /** Formats one end, for example `(v) => `${v} $``. */
  format?: (value: number) => string;
  /** Joins the two formatted ends in the shown value. */
  separator?: string;
  icon?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** Two-thumb range slider. Keys on each thumb: arrows, Home, End, PageUp/PageDown (native). */
export function RangeSlider({
  label,
  minLabel,
  maxLabel,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  minGap = 0,
  format,
  separator = ' – ',
  icon,
  disabled,
  className,
}: RangeSliderProps) {
  const id = useId();
  const [low, high] = normalizeRange(value, min, max, minGap);
  const lowPct = sliderPercent(low, min, max);
  const highPct = sliderPercent(high, min, max);
  const fmt = format ?? String;
  const shown = `${fmt(low)}${separator}${fmt(high)}`;
  const move = (end: 'low' | 'high', raw: string) => {
    const next = moveRangeEnd([low, high], end, Number(raw), min, max, minGap);
    if (next[0] !== low || next[1] !== high) onChange(next);
  };
  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className={cn('flex flex-col gap-1', className)}
    >
      <div className="flex items-start justify-between gap-3 text-sm">
        <span id={`${id}-label`} className="flex min-w-0 items-center gap-1.5 font-medium text-fg">
          {icon && (
            <span className="shrink-0 text-mute" aria-hidden>
              {icon}
            </span>
          )}
          <span className="min-w-0 break-words">{label}</span>
        </span>
        <output
          htmlFor={`${id}-low ${id}-high`}
          className="shrink-0 whitespace-nowrap tabular-nums text-mute"
        >
          {shown}
        </output>
      </div>
      <div
        className={cn(
          'blue-design-range-pair',
          disabled && 'cursor-not-allowed opacity-(--ap-disabled-opacity)',
        )}
        style={{
          backgroundImage: `linear-gradient(to right, var(--ap-border) ${lowPct}%, var(--ap-accent-solid, currentColor) ${lowPct}%, var(--ap-accent-solid, currentColor) ${highPct}%, var(--ap-border) ${highPct}%)`,
        }}
      >
        <input
          id={`${id}-low`}
          type="range"
          aria-label={minLabel}
          aria-valuetext={fmt(low)}
          min={min}
          max={max}
          step={step}
          value={low}
          disabled={disabled}
          onChange={(e) => move('low', e.currentTarget.value)}
          // When both thumbs sit at the top end, the low one must be on top or it can never move back.
          className={cn('blue-design-slider', lowPct > 50 && 'z-10')}
        />
        <input
          id={`${id}-high`}
          type="range"
          aria-label={maxLabel}
          aria-valuetext={fmt(high)}
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          onChange={(e) => move('high', e.currentTarget.value)}
          className="blue-design-slider"
        />
      </div>
    </div>
  );
}
