/**
 * Progress.tsx: the bar for long jobs (uploads, exports, builds, imports).
 *
 * Where it lives: packages/ui. Show it next to the job, not in a page change. Pass value
 * (0 to max) for a known amount of work, or leave value out to show that work is running
 * without knowing how far along it is.
 *
 * Detail (optional): count shows "3 sur 29" and the percent; remainingMs shows the time left
 * ("environ 10 s restant"), or "estimation en cours" while there is no rate yet (see progress-eta.ts).
 * status "done" or "error" replaces the text; "error" turns the bar red.
 *
 * Worth knowing: label is required and is read by screen readers; pass a translated string.
 * The bar only changes width and colour, and the indeterminate bar pulses instead of moving.
 */
import { useUiT } from './catalog';
import { cn } from './cn';
import { formatDuration, percentOf } from './progress-eta';

export type ProgressStatus = 'running' | 'done' | 'error';

export interface ProgressProps {
  /** Current amount, from 0 to max. Leave out for an indeterminate job. */
  value?: number;
  max?: number;
  /** Accessible name, for example "Export" in the current language. */
  label: string;
  /** Show "3 sur 29" and the percent under the bar. */
  count?: boolean;
  /** Milliseconds left (see progress-eta.ts). null = still estimating. Omit to hide the time left. */
  remainingMs?: number | null;
  status?: ProgressStatus;
  className?: string;
}

export function Progress({
  value,
  max = 100,
  label,
  count = false,
  remainingMs,
  status = 'running',
  className,
}: ProgressProps) {
  const t = useUiT();
  const indeterminate = value === undefined;
  const percent = indeterminate ? 0 : percentOf(value, max);
  const showDetail = count || remainingMs !== undefined || status !== 'running';

  let detail: string;
  if (status === 'done') detail = t('Ui.Progress.Done.Label');
  else if (status === 'error') detail = t('Ui.Progress.Error.Label');
  else if (indeterminate) detail = t('Ui.Progress.Working.Label');
  else {
    const parts: string[] = [];
    if (count) parts.push(t('Ui.Progress.Count.Label', { value, total: max }));
    if (remainingMs === null) parts.push(t('Ui.Progress.Estimating.Label'));
    else if (remainingMs !== undefined) {
      parts.push(t('Ui.Progress.Eta.Label', { time: formatDuration(remainingMs) }));
    }
    detail = parts.join(', ');
  }

  const bar = (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : value}
      aria-valuetext={showDetail ? detail : undefined}
      data-status={status}
      className={cn(
        'h-2 w-full overflow-hidden rounded-full border-[length:var(--ap-border-width)] border-[color:var(--ap-border)] bg-[var(--ap-surface)]',
        !showDetail && className,
      )}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none',
          status === 'error' ? 'bg-[var(--ap-danger)]' : 'bg-[var(--ap-accent-solid)]',
          indeterminate && status === 'running' && 'w-2/5 animate-pulse motion-reduce:animate-none',
        )}
        style={indeterminate ? undefined : { width: `${percent}%` }}
      />
    </div>
  );

  if (!showDetail) return bar;
  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      {bar}
      <p
        className={cn(
          'm-0 flex justify-between gap-3 text-xs',
          status === 'error' ? 'text-[color:var(--ap-danger)]' : 'text-mute',
        )}
      >
        <span>{detail}</span>
        {count && status === 'running' && !indeterminate ? (
          <span className="tabular-nums">
            {t('Ui.Progress.Percent.Label', { percent: Math.round(percent) })}
          </span>
        ) : null}
      </p>
    </div>
  );
}
