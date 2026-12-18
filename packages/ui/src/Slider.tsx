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
  label: string;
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
      <div className="flex items-center justify-between gap-2 text-sm">
        <label htmlFor={id} className="flex items-center gap-1.5 font-medium text-fg">
          {icon && (
            <span className="text-mute" aria-hidden>
              {icon}
            </span>
          )}
          {label}
        </label>
        <output htmlFor={id} className="tabular-nums text-mute">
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
        className="blue-design-slider h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-acc disabled:cursor-not-allowed disabled:opacity-50"
        style={{
          background: `linear-gradient(to right, var(--ap-accent-solid, currentColor) ${pct}%, var(--ap-border) ${pct}%)`,
        }}
      />
    </div>
  );
}
