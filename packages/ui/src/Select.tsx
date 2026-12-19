/**
 * Select.tsx: the shared drop-down choice field, with a required label, a description, an error
 * line and a placeholder.
 *
 * Where it lives: packages/ui, next to Input and Textarea. Use it for a choice from a longer list
 * (more than about six options) in a form. For a short list where every option should show at once,
 * use RadioGroup; for a view switch, use SegmentedControl.
 *
 * What it gives you: a native select, so the browser provides the popup, the keyboard (type a
 * letter to jump, arrows, Enter) and the screen reader role. It has the same border, focus ring,
 * hover and error colours as Input, and a chevron that sits in the field. The error and description
 * are linked to the select for screen readers.
 *
 * Worth knowing: it is a forwardRef component, like Input. Pass options as `options`, or as
 * `<option>` children for groups. With `placeholder`, a first option asks the user to choose. It
 * is disabled, so the user cannot pick it back, and it shows while the value is "".
 */
import { ChevronDown } from 'lucide-react';
import { forwardRef, type ReactNode, type SelectHTMLAttributes, useId } from 'react';
import { cn } from './cn';

export interface SelectOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  /** Visible and accessible name. Required. */
  label: string;
  options?: SelectOption[];
  /** Shown as the first, empty option, until a value is chosen. */
  placeholder?: string;
  /** Optional line under the label, linked to the select for screen readers. */
  description?: string;
  error?: string;
  /** Use for `<optgroup>` or custom option markup instead of `options`. */
  children?: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, placeholder, description, error, children, className, id, disabled, ...rest },
  ref,
) {
  const auto = useId();
  const fieldId = id ?? auto;
  const descId = `${fieldId}-desc`;
  const errId = `${fieldId}-err`;
  const describedBy = [description ? descId : null, error ? errId : null].filter(Boolean).join(' ');

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={fieldId} className="text-sm font-medium">
        {label}
      </label>
      {description && (
        <span id={descId} className="text-sm text-mute">
          {description}
        </span>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={fieldId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          // blue-design-bare: the select box draws the focus ring, not the global accent outline.
          className={cn(
            'blue-design-bare blue-design-field min-h-11 w-full appearance-none rounded-blue-design-sm border bg-bg py-1.5 pr-9 pl-2.5 text-sm text-fg outline-none transition-colors sm:min-h-8',
            'focus:border-acc focus:bg-acc/5',
            'disabled:cursor-not-allowed disabled:opacity-(--ap-disabled-opacity)',
            error ? 'border-bad' : 'border-field hover:enabled:border-mute',
          )}
          {...rest}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options?.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-mute"
        />
      </div>
      {error && (
        <span id={errId} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
});
