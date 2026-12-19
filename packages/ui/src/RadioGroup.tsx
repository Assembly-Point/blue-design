/**
 * RadioGroup.tsx: pick exactly one option from a short list, with every choice visible at once.
 *
 * Where it lives: packages/ui, next to Checkbox and Switch. Use it for a choice of two to about
 * six options that the user should see all at once (a format, a plan, a yes or no with three
 * answers). For longer lists use Select; for a view switch that changes the page at once use
 * SegmentedControl.
 *
 * What it gives you: a real fieldset with a legend (the group's accessible name), and native
 * input type="radio" elements that share one name. The browser already gives arrow-key
 * movement, Tab into and out of the group, and form submission, so nothing is re-implemented.
 * Each option can carry a description, linked to its radio for screen readers. Disabled options
 * are skipped by the arrow keys, as the browser does.
 *
 * Worth knowing: controlled. Pass `value` (null for nothing chosen yet) and `onChange`. Colour
 * changes on hover, press and focus only; the circle never changes size.
 */
import { type ReactNode, useId } from 'react';
import { cn } from './cn';

export interface RadioOption<V extends string> {
  value: V;
  label: ReactNode;
  /** Optional line under the label, linked to the radio for screen readers. */
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps<V extends string> {
  /** Visible and accessible name of the group (the legend). Required. */
  label: string;
  options: RadioOption<V>[];
  /** The chosen value, or null when nothing is chosen. */
  value: V | null;
  onChange: (value: V) => void;
  /** Optional line under the legend, linked to the group. */
  description?: string;
  /** Error message; marks every radio as invalid. */
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function RadioGroup<V extends string>({
  label,
  options,
  value,
  onChange,
  description,
  error,
  disabled = false,
  className,
}: RadioGroupProps<V>) {
  const auto = useId();
  const descId = `${auto}-desc`;
  const errId = `${auto}-err`;
  const describedBy = [description ? descId : null, error ? errId : null].filter(Boolean).join(' ');

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={describedBy || undefined}
      className={cn('flex min-w-0 flex-col gap-2 border-0 p-0', className)}
    >
      <legend className="mb-1 p-0 text-sm font-medium text-fg">{label}</legend>
      {description && (
        <p id={descId} className="m-0 text-sm text-mute">
          {description}
        </p>
      )}
      <div className="flex flex-col gap-2">
        {options.map((option, index) => {
          // The index, not the value: a value may hold spaces or punctuation that is not valid in an id.
          const optionId = `${auto}-${index}`;
          const optionDescId = `${optionId}-desc`;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={cn(
                'inline-flex cursor-pointer items-start gap-2.5 text-sm text-fg',
                (disabled || option.disabled) &&
                  'cursor-not-allowed opacity-(--ap-disabled-opacity)',
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={auto}
                value={option.value}
                checked={value === option.value}
                disabled={disabled || option.disabled}
                aria-invalid={error ? true : undefined}
                aria-describedby={option.description ? optionDescId : undefined}
                // Guarded here too: a disabled radio must never report a choice, whatever the browser sends.
                onChange={() => {
                  if (!disabled && !option.disabled) onChange(option.value);
                }}
                className={cn(
                  'mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-full border border-field bg-bg',
                  'checked:border-acc-solid checked:bg-acc-solid checked:shadow-[inset_0_0_0_3px_var(--ap-bg)]',
                  'hover:enabled:border-mute focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
                  error && 'border-bad',
                )}
              />
              <span className="flex flex-col">
                <span className="font-medium">{option.label}</span>
                {option.description && (
                  <span id={optionDescId} className="text-mute">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <span id={errId} className="text-sm text-bad">
          {error}
        </span>
      )}
    </fieldset>
  );
}
