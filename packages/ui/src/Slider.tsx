import { type ReactNode, useId } from 'react';
import { cn } from './cn';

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
  const span = max - min || 1;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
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
        className="apds-slider h-2 w-full cursor-pointer appearance-none rounded-full bg-line accent-acc disabled:cursor-not-allowed disabled:opacity-50"
        style={{
          background: `linear-gradient(to right, var(--ap-accent-solid, currentColor) ${pct}%, var(--ap-border) ${pct}%)`,
        }}
      />
    </div>
  );
}
