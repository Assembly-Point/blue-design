/**
 * SegmentedControl.tsx: pick one value out of a few, shown side by side on a muted track.
 *
 * Where it lives: packages/ui. Use it for a short set of mutually exclusive options that change a
 * view at once: a chart period (1 week, 1 month, 1 year, all), a unit, a sort order. For views
 * with their own panel use LineTabs; for more than about six options use a select.
 *
 * Behaviour: a radio group (role="radiogroup"). Tab enters on the chosen option; arrow keys, Home
 * and End move and choose, like native radios; disabled options are skipped. Controlled: the caller
 * owns `value` (keep it in the URL). The chosen option is a solid accent pill, so the value reads at a
 * glance in every skin; hover and press change colour only.
 */
import { type HTMLAttributes, type KeyboardEvent, type ReactNode, useRef } from 'react';
import { cn } from './cn';

export interface SegmentedOption<V extends string> {
  value: V;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** Tooltip for an abbreviated label (1w, 5y); the accessible name when the label is icon-only. */
  title?: string;
}

export interface SegmentedControlProps<V extends string>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  options: SegmentedOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Accessible name of the group. Required. */
  label: string;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

/** Index of the next enabled option from `from` in `step` direction, wrapping; -1 when none. */
export function nextEnabled(options: { disabled?: boolean }[], from: number, step: 1 | -1): number {
  const n = options.length;
  for (let k = 1; k <= n; k++) {
    const i = (((from + step * k) % n) + n) % n;
    if (!options[i]?.disabled) return i;
  }
  return -1;
}

export function SegmentedControl<V extends string>({
  options,
  value,
  onChange,
  label,
  size = 'md',
  disabled = false,
  className,
  ...rest
}: SegmentedControlProps<V>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const all = disabled ? options.map((o) => ({ ...o, disabled: true })) : options;
  const current = all.findIndex((o) => o.value === value);
  // Tab stop: the chosen option, or the first enabled one when nothing valid is chosen.
  const tabStop = current >= 0 && !all[current]?.disabled ? current : nextEnabled(all, -1, 1);

  const go = (i: number) => {
    const o = all[i];
    if (i < 0 || !o || o.disabled) return;
    if (o.value !== value) onChange(o.value);
    refs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const from = current >= 0 ? current : tabStop;
    let i = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = nextEnabled(all, from, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = nextEnabled(all, from, -1);
    else if (e.key === 'Home') i = nextEnabled(all, -1, 1);
    else if (e.key === 'End') i = nextEnabled(all, all.length, -1);
    else return;
    e.preventDefault();
    go(i);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      className={cn(
        'inline-flex max-w-full min-w-0 flex-wrap gap-1 rounded-blue-design border-[length:var(--ap-border-width)] border-line bg-[var(--ap-hover)] p-1',
        className,
      )}
      {...rest}
    >
      {all.map((o, i) => {
        const on = i === current;
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            title={o.title}
            disabled={o.disabled}
            tabIndex={i === tabStop ? 0 : -1}
            onClick={() => go(i)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-blue-design-sm border-0 font-medium whitespace-nowrap transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
              'disabled:cursor-not-allowed disabled:opacity-[var(--ap-disabled-opacity,0.5)]',
              // 44 px tall on touch screens, compact with a mouse.
              size === 'sm'
                ? 'min-h-11 px-2.5 text-xs sm:min-h-7'
                : 'min-h-11 px-3 text-sm sm:min-h-8',
              on
                ? 'bg-acc-solid text-acc-fg shadow-[var(--ap-shadow-sm)]'
                : 'bg-transparent text-mute hover:enabled:bg-fg/10 hover:enabled:text-fg active:enabled:bg-fg/15',
            )}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
