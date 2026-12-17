/**
 * Progress.tsx: the bar for long jobs (uploads, exports, builds, imports).
 *
 * Where it lives: packages/ui. Show it next to the job, not in a page change. Pass value
 * (0 to max) for a known amount of work, or leave value out to show that work is running
 * without knowing how far along it is.
 *
 * Worth knowing: label is required and is read by screen readers; pass a translated string.
 * The bar only changes width and colour, and the indeterminate bar pulses instead of moving.
 */
import { cn } from './cn';

export interface ProgressProps {
  /** Current amount, from 0 to max. Leave out for an indeterminate job. */
  value?: number;
  max?: number;
  /** Accessible name, for example "Export" in the current language. */
  label: string;
  className?: string;
}

export function Progress({ value, max = 100, label, className }: ProgressProps) {
  const indeterminate = value === undefined;
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      className={cn(
        'h-2 w-full overflow-hidden rounded-full border-[length:var(--ap-border-width)] border-[color:var(--ap-border)] bg-[var(--ap-surface)]',
        className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full bg-[var(--ap-accent-solid)] transition-[width] duration-300',
          indeterminate && 'w-2/5 animate-pulse',
        )}
        style={indeterminate ? undefined : { width: `${percent}%` }}
      />
    </div>
  );
}
