/**
 * Checkbox.tsx: a native checkbox with a required label, an optional description, an
 * indeterminate state and an error line.
 *
 * Where it lives: packages/ui. Use it for a choice that waits for a submit (a form, a list of
 * items to act on). For a setting that takes effect at once, use Switch instead.
 *
 * What it gives you: a real input type="checkbox", so the browser, the keyboard and screen
 * readers already know it. The label wraps the input, so a click anywhere on the text toggles
 * it. indeterminate is set on the DOM node (it has no HTML attribute), for "some of these".
 *
 * Colour changes only on hover, press and focus; the box never changes size.
 */
import { type InputHTMLAttributes, useEffect, useId, useRef } from 'react';
import { cn } from './cn';
import { FIELD_BORDER } from './controlEdge';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'children'> {
  /** Visible and accessible name. Required. */
  label: string;
  /** Optional line under the label, linked to the input for screen readers. */
  description?: string;
  /** Error message; marks the box as invalid. */
  error?: string;
  /** Mixed state for a parent whose children are only partly checked. */
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
}

export function Checkbox({
  label,
  description,
  error,
  indeterminate = false,
  onChange,
  className,
  id,
  disabled,
  ...rest
}: CheckboxProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const descId = `${inputId}-desc`;
  const errId = `${inputId}-err`;
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label
        htmlFor={inputId}
        className={cn(
          'inline-flex cursor-pointer items-start gap-2.5 text-sm text-fg',
          disabled && 'cursor-not-allowed opacity-(--ap-disabled-opacity)',
        )}
      >
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [description ? descId : null, error ? errId : null].filter(Boolean).join(' ') ||
            undefined
          }
          onChange={(e) => onChange?.(e.currentTarget.checked)}
          className={cn(
            'peer mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-[4px] border-field bg-bg',
            FIELD_BORDER,
            'checked:border-acc-solid checked:bg-acc-solid indeterminate:border-acc-solid indeterminate:bg-acc-solid',
            'hover:enabled:border-mute hover:enabled:not-checked:not-indeterminate:bg-fg/5 active:enabled:not-checked:not-indeterminate:bg-fg/10 hover:enabled:checked:bg-acc-solid/85 active:enabled:checked:bg-acc-solid/70 hover:enabled:indeterminate:bg-acc-solid/85 active:enabled:indeterminate:bg-acc-solid/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
            'bg-no-repeat bg-center',
            error && 'border-bad',
          )}
          {...rest}
        />
        <span className="flex flex-col">
          <span className="font-medium">{label}</span>
          {description && (
            <span id={descId} className="text-mute">
              {description}
            </span>
          )}
        </span>
      </label>
      {error && (
        <span id={errId} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
}
