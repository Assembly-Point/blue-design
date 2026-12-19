/**
 * Select.tsx: the shared pick-one field, a styled native <select>.
 *
 * Where it lives: packages/ui, imported from @blue-design/ui. Apps and packages had bare <select>
 * elements with their own borders and no label link; this gives them the same box, label, error
 * line and focus treatment as Input.
 *
 * What it gives you: <Select label="Size" options={[{ value: 's', label: 'Small' }]} value={v}
 * onChange={(e) => setV(e.target.value)} />. Pass options, or <option>/<optgroup> children when you
 * need groups. placeholder adds a first empty choice. hideLabel keeps the label for screen readers
 * only (toolbars). Everything else goes to the native element, and the ref reaches it.
 *
 * Worth knowing: it stays native on purpose. The phone picker, typeahead, form submit and screen
 * reader support come free and are better than any custom listbox. Use Combobox when people need to
 * type to filter a long list.
 */
import { forwardRef, type ReactNode, type SelectHTMLAttributes, useId } from 'react';
import { cn } from './cn';

/** One choice in a Select. */
export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'multiple'> {
  label: string;
  /** Visually hide the label (it stays for screen readers). */
  hideLabel?: boolean;
  options?: readonly SelectOption[];
  /** Adds a first, empty choice with this text. */
  placeholder?: string;
  icon?: ReactNode;
  error?: string;
  children?: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hideLabel = false, options, placeholder, icon, error, className, id, children, ...rest },
  ref,
) {
  const auto = useId();
  const selectId = id ?? auto;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={selectId} className={cn('text-sm font-medium', hideLabel && 'sr-only')}>
        {label}
      </label>
      <div
        className={cn(
          'blue-design-field relative flex items-center gap-2 rounded-blue-design-sm border bg-bg pl-2.5 transition-colors focus-within:border-acc focus-within:bg-acc/5',
          error ? 'border-bad' : 'border-field',
          !error && !rest.disabled && 'hover:border-mute',
          rest.disabled && 'opacity-(--ap-disabled-opacity)',
        )}
      >
        {icon && <span className="text-mute">{icon}</span>}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${selectId}-err` : undefined}
          // blue-design-bare: the box draws the focus ring, as in Input. appearance-none drops the
          // platform arrow so the chevron below is the same in every browser and theme.
          className="blue-design-bare min-w-0 flex-1 cursor-pointer appearance-none border-0 bg-transparent py-1.5 pr-8 text-sm text-fg outline-none disabled:cursor-not-allowed"
          {...rest}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options?.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled}>
              {o.label}
            </option>
          ))}
          {children}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="pointer-events-none absolute right-2.5 size-4 text-mute"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </div>
      {error && (
        <span id={`${selectId}-err`} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
});
