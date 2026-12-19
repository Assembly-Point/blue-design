/**
 * RadioGroup.tsx: a set of native radio buttons with a required group name.
 *
 * Where it lives: packages/ui. Use it to pick exactly one option out of a short list. For an
 * on/off setting use Switch; for several independent choices use Checkbox.
 *
 * What it gives you: real input type="radio" elements sharing one name, so the browser already
 * does Tab into the group, arrow keys to move and select, and screen readers announce "n of m".
 * The group is a fieldset with a legend, which is the accessible name. Works controlled (value)
 * or uncontrolled (defaultValue).
 *
 * Each row's label is at least 24 px tall (WCAG 2.5.8) and the whole row is clickable, while the
 * visible dot stays 16 px. Colour changes only on hover, press and focus; nothing changes size.
 */
import { Check } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { cn } from './cn';
import { FIELD_BORDER } from './controlEdge';

export interface RadioOption<T extends string = string> {
  value: T;
  label: ReactNode;
  /** Optional line under the label, linked to the input for screen readers. */
  description?: ReactNode;
  /** Optional icon shown between the dot and the label; decorative. */
  icon?: ReactNode;
  disabled?: boolean;
  /** Accessible name for the option when its label is only a picture (card variant). */
  ariaLabel?: string;
}

export interface RadioGroupProps<T extends string = string> {
  /** Selected value; makes the group controlled. */
  value?: T;
  /** Initial value when uncontrolled. */
  defaultValue?: T;
  onChange?: (value: T) => void;
  options: RadioOption<T>[];
  /** Name of the group, used as the legend. Required. */
  label: ReactNode;
  /** Hide the legend visually; screen readers still read it. */
  hideLabel?: boolean;
  /** Form field name; generated when omitted. */
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  className?: string;
  /**
   * 'dot' is the plain list. 'card' makes each option a bordered tile with the native radio hidden:
   * the chosen tile gets an accent border, a tint and a check mark, so colour is never the only cue.
   */
  variant?: 'dot' | 'card';
  /** Card variant: show the check mark on the chosen tile. Turn off for picture-only tiles. */
  checkmark?: boolean;
  /** Called when the chosen option is clicked again, for groups that may be cleared. */
  onDeselect?: () => void;
}

export function RadioGroup<T extends string = string>({
  value,
  defaultValue,
  onChange,
  options,
  label,
  hideLabel = false,
  name,
  orientation = 'vertical',
  disabled = false,
  className,
  variant = 'dot',
  checkmark = true,
  onDeselect,
}: RadioGroupProps<T>) {
  const card = variant === 'card';
  const auto = useId();
  const groupName = name ?? auto;
  const [inner, setInner] = useState<T | undefined>(defaultValue);
  const current = value !== undefined ? value : inner;

  const pick = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <fieldset disabled={disabled} className={cn('m-0 min-w-0 border-0 p-0', className)}>
      <legend className={cn('mb-1 p-0 text-sm font-medium text-fg', hideLabel && 'sr-only')}>
        {label}
      </legend>
      <div
        className={cn(
          'flex gap-x-4 gap-y-0.5',
          orientation === 'vertical' ? 'flex-col' : 'flex-row flex-wrap',
          card && 'gap-2',
        )}
      >
        {options.map((o) => {
          const id = `${groupName}-${o.value}`;
          const off = disabled || o.disabled;
          return (
            <label
              key={o.value}
              htmlFor={id}
              className={cn(
                card
                  ? 'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-blue-design-sm border-field bg-bg px-3 py-2 text-sm text-fg motion-safe:transition-colors hover:border-mute hover:not-has-checked:bg-ap-hover active:not-has-checked:bg-ap-press has-checked:border-acc-solid has-checked:bg-acc/10 has-checked:shadow-[inset_0_0_0_1px_var(--ap-accent-solid)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-acc'
                  : // The row, not the dot, is the touch target: 44 px on phones and touch screens (responsive.css).
                    'inline-flex min-h-6 cursor-pointer items-start gap-2.5 py-0.5 text-sm text-fg max-md:min-h-11 max-md:items-center pointer-coarse:min-h-11 pointer-coarse:items-center',
                card && FIELD_BORDER,
                off && 'cursor-not-allowed opacity-50',
              )}
            >
              <input
                id={id}
                type="radio"
                name={groupName}
                value={o.value}
                checked={current === o.value}
                disabled={off}
                aria-describedby={o.description ? `${id}-desc` : undefined}
                aria-label={o.ariaLabel}
                onChange={() => pick(o.value)}
                onClick={() => {
                  if (onDeselect && current === o.value) onDeselect();
                }}
                className={
                  card
                    ? 'peer sr-only'
                    : cn(
                        // border-mute, not the border token: an unchecked dot must reach 3:1 against the page (WCAG 1.4.11).
                        'blue-design-radio mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-full border-mute bg-bg max-md:mt-0 pointer-coarse:mt-0',
                        FIELD_BORDER,
                        'checked:border-acc-solid checked:bg-acc-solid checked:shadow-[inset_0_0_0_3px_var(--ap-bg)]',
                        'hover:enabled:border-acc-solid active:enabled:not-checked:bg-acc/20 motion-safe:transition-colors',
                        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc',
                        'disabled:cursor-not-allowed',
                      )
                }
              />
              {card && checkmark && (
                // Always laid out, only shown when chosen, so choosing never moves the tile.
                <Check
                  aria-hidden
                  className={cn('size-4 shrink-0', current === o.value ? 'text-acc' : 'invisible')}
                />
              )}
              {o.icon && (
                <span aria-hidden className="mt-0.5 inline-flex shrink-0 items-center">
                  {o.icon}
                </span>
              )}
              <span className="flex flex-col">
                <span className="font-medium">{o.label}</span>
                {o.description && (
                  <span id={`${id}-desc`} className="text-mute">
                    {o.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
