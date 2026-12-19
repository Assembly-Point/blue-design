/**
 * Slider.tsx: the shared range slider with a label, an icon and the current value.
 *
 * Where it lives: packages/ui, used by every app that needs a numeric setting (volume,
 * blur, speed, quality). The look follows the theme, so sliders match in light and dark.
 *
 * What it gives you: a labelled native range input with an optional icon, the value shown
 * at the end, and a format function to print it (for example adding a percent sign). It is
 * controlled: you pass value and onChange, and it stores nothing itself.
 *
 * Worth knowing: keyboard support (arrows, Home, End, PageUp, PageDown) comes from the
 * browser's native range input, so do not replace it with a custom widget without
 * keeping those keys.
 */
import { type ReactNode, useId } from 'react';
import { cn } from './cn';
import { sliderPercent } from './sliderMath';

export interface SliderProps {
  /** Accessible name. Shown above the track unless hideLabel is set. */
  label: string;
  /** Bare mode: no label row and no value text, only the track. The label stays as the accessible name. */
  hideLabel?: boolean;
  icon?: ReactNode;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  /** Formats the shown value, for example `(v) => `${v} %``. */
  format?: (value: number) => string;
  disabled?: boolean;
  className?: string;
}

/** Themed range slider with a label, an icon and the current value. Keys: arrows, Home, End, PageUp/PageDown (native). */
export function Slider({
  label,
  hideLabel = false,
  icon,
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  format,
  disabled,
  className,
}: SliderProps) {
  const id = useId();
  const pct = sliderPercent(value, min, max);
  const shown = format ? format(value) : String(value);
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className={cn('flex items-start justify-between gap-3 text-sm', hideLabel && 'sr-only')}>
        <label htmlFor={id} className="flex min-w-0 items-center gap-1.5 font-medium text-fg">
          {icon && (
            <span className="shrink-0 text-mute" aria-hidden>
              {icon}
            </span>
          )}
          {/* min-w-0 + break-words: a long label wraps inside its own column, never over the track or the value. */}
          <span className="min-w-0 break-words">{label}</span>
        </label>
        <output htmlFor={id} className="shrink-0 whitespace-nowrap tabular-nums text-mute">
          {shown}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.currentTarget.value))}
        className="blue-design-slider h-2 w-full cursor-pointer appearance-none rounded-full bg-transparent accent-acc disabled:cursor-not-allowed disabled:opacity-(--ap-disabled-opacity)"
        // The track is a thin strip centred in the input: on phones the input is 44 px tall for touch
        // (responsive.css), and a full-height gradient would turn the track into a thick bar.
        style={{
          backgroundImage: `linear-gradient(to right, var(--ap-accent-solid, currentColor) ${pct}%, var(--ap-border) ${pct}%)`,
          backgroundSize: '100% 0.5rem',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />
    </div>
  );
}
