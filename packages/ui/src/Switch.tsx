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

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  className,
  onClick,
  ...rest
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      // The caller's onClick runs first and can cancel the toggle; it used to replace the toggle entirely.
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) onChange(!checked);
      }}
      className={cn(
        // Chakra look: slim pill track, white thumb inset 2px, accent fill when on.
        // blue-design-bare: no pearl rim on the track. The before: layer is an invisible 44 px touch target.
        'blue-design-bare relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
        "before:absolute before:-inset-x-1 before:-inset-y-3 before:content-['']",
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
        'disabled:cursor-not-allowed disabled:opacity-(--ap-disabled-opacity)',
        checked
          ? 'bg-acc-solid hover:enabled:brightness-110 active:enabled:brightness-90'
          : 'bg-fg/25 hover:enabled:bg-fg/35 active:enabled:bg-fg/45',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none block size-4 rounded-full bg-white shadow-sm transition-transform',
          checked ? 'translate-x-4' : 'translate-x-0',
        )}
      />
    </button>
  );
}
