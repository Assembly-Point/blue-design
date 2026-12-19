/**
 * Textarea.tsx: the shared multi-line text field, with a required label, an error line and
 * an optional character counter.
 *
 * Where it lives: packages/ui, next to Input. Use it for notes, messages and descriptions.
 *
 * What it gives you: the same look as Input (border, focus ring, error colour), a label that is
 * linked to the field, and an error message that screen readers hear with the field. When
 * maxLength is set, a counter shows "n / max" and turns the error colour at the limit.
 *
 * Worth knowing: it is a forwardRef component, like Input. Resizing is left to the browser's
 * grip, and the field only changes border and background colour on hover and focus.
 */
import { forwardRef, type TextareaHTMLAttributes, useId, useState } from 'react';
import { cn } from './cn';
import { CONTROL_SHADOW, FIELD_BORDER } from './controlEdge';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Visible and accessible name. Required. */
  label: string;
  error?: string;
  /** Hide the label visually; screen readers still read it. */
  hideLabel?: boolean;
  /** Shows a counter of characters typed against maxLength. */
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    error,
    showCount = false,
    hideLabel = false,
    maxLength,
    rows = 4,
    className,
    id,
    value,
    defaultValue,
    onChange,
    ...rest
  },
  ref,
) {
  const auto = useId();
  const fieldId = id ?? auto;
  const errId = `${fieldId}-err`;
  // Uncontrolled use (defaultValue): the browser owns the text, so track its length ourselves.
  const [typedLength, setTypedLength] = useState(() =>
    typeof defaultValue === 'string' ? defaultValue.length : 0,
  );
  const length = typeof value === 'string' ? value.length : typedLength;
  const atLimit = maxLength !== undefined && length >= maxLength;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={fieldId} className={cn('text-sm font-medium', hideLabel && 'sr-only')}>
        {label}
      </label>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          setTypedLength(event.currentTarget.value.length);
          onChange?.(event);
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errId : undefined}
        className={cn(
          // blue-design-bare: only the pearl halo of .blue-design-field draws the focus, not the global accent outline on top of it.
          'blue-design-bare blue-design-field min-h-[5rem] w-full resize-y rounded-blue-design-sm bg-bg px-2.5 py-1.5 text-sm text-fg outline-none transition-colors placeholder:text-mute disabled:opacity-(--ap-disabled-opacity)',
          FIELD_BORDER,
          CONTROL_SHADOW,
          'focus:border-acc focus:bg-acc/5',
          error ? 'border-bad' : 'border-field hover:enabled:border-mute',
        )}
        {...rest}
      />
      <div className="flex justify-between gap-2 text-sm">
        {error ? (
          <span id={errId} className="text-bad">
            {error}
          </span>
        ) : (
          <span />
        )}
        {showCount && maxLength !== undefined && (
          <span className={cn('tabular-nums text-mute', atLimit && 'text-bad')} aria-live="polite">
            {length} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
});
