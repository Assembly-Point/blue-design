/**
 * Input.tsx: the shared text field, with a floating label, an icon, an error line and
 * an optional outline.
 *
 * Where it lives: packages/ui, the form control every app imports from @blue-design/ui so that
 * all forms look and behave the same in light and dark mode.
 *
 * What it gives you: a required label (shown above or inside the field), an optional icon
 * at the start, a trailing slot (for example a ListeningOrb while voice listens), and an
 * error message that is linked to the input for screen readers. Set outline to wrap the
 * field in an Outline that glows and ripples, driven by getLevel for the voice loudness.
 *
 * Worth knowing: it is a forwardRef component, so react-hook-form and focus code can reach
 * the native input. The id is generated with useId unless you pass your own.
 */
import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from './cn';
import { Outline } from './Outline';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
  error?: string;
  /** Outline: a pearl border that glows and sparkles (for example while voice chat listens). */
  outline?: boolean;
  /** Voice loudness (0 to 1) for the outline glow and ripples. */
  getLevel?: () => number;
  /** Shown at the end of the field (for example a ListeningOrb while voice listens). */
  trailing?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, icon, error, outline = false, getLevel, trailing, className, id, ...rest },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <Outline active={outline} getLevel={getLevel}>
        <div
          className={cn(
            // A disabled field must not answer the pointer: hover only when the input is enabled.
            'blue-design-field relative flex items-center gap-2 rounded-blue-design-sm border bg-bg px-2.5 transition-colors focus-within:border-acc focus-within:bg-acc/5 has-[input:disabled]:cursor-not-allowed has-[input:disabled]:bg-fg/5',
            error ? 'border-bad' : 'border-line has-[input:enabled]:hover:border-mute',
          )}
        >
          {icon && <span className="text-mute">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-err` : undefined}
            // blue-design-bare: the field box draws the focus ring; without it the global focus outline
            // also wraps this inner input and pokes out past the box edges as green lines.
            className="blue-design-bare min-w-0 flex-1 border-0 bg-transparent py-1.5 text-sm text-fg outline-none placeholder:text-mute disabled:opacity-50"
            {...rest}
          />
          {trailing}
        </div>
      </Outline>
      {error && (
        <span id={`${inputId}-err`} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
});
