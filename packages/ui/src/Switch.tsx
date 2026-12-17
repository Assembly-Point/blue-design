/**
 * Switch.tsx: an on/off toggle (role="switch") shared by every app.
 *
 * Where it lives: packages/ui. Use it for a setting that takes effect at once. Use a checkbox
 * for a choice that waits for a submit. The label is required: a switch with no name is unusable
 * for screen readers, and the visible text is given by the caller.
 *
 * Colour changes only on hover, press and focus; the thumb never changes size.
 */
import type { ButtonHTMLAttributes } from 'react';
import { cn } from './cn';

export interface SwitchProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name. Required. */
  label: string;
}

export function Switch({ checked, onChange, label, disabled, className, ...rest }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-line bg-line transition-colors',
        'hover:border-acc focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
        'active:bg-acc/30 disabled:cursor-not-allowed disabled:opacity-50',
        checked && 'bg-acc',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none block size-4 rounded-full bg-panel shadow transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  );
}
