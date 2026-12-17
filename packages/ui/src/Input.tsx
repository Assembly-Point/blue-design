/**
 * Input.tsx: the shared text field, with a floating label, an icon, an error line and
 * an optional "magic" outline.
 *
 * Where it lives: packages/ui, the form control every app imports from @apds/ui so that
 * all forms look and behave the same in light and dark mode.
 *
 * What it gives you: a required label (shown above or inside the field), an optional icon
 * at the start, a trailing slot (for example a ListeningOrb while voice listens), and an
 * error message that is linked to the input for screen readers. Set magic to wrap the
 * field in a MagicOutline that glows and ripples, driven by getLevel for the voice loudness.
 *
 * Worth knowing: it is a forwardRef component, so react-hook-form and focus code can reach
 * the native input. The id is generated with useId unless you pass your own.
 */
import { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from './cn';
import { MagicOutline } from './MagicOutline';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
  error?: string;
  /** Magic outline: pearl border, glow and sparkles (for example while voice chat listens). */
  magic?: boolean;
  /** Voice loudness (0 to 1) for the magic outline's glow and ripples. */
  getLevel?: () => number;
  /** Shown at the end of the field (for example a ListeningOrb while voice listens). */
  trailing?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, icon, error, magic = false, getLevel, trailing, className, id, ...rest },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <MagicOutline active={magic} getLevel={getLevel}>
        <div
          className={cn(
            'apds-field relative flex items-center gap-2 rounded-apds-sm border bg-bg px-2.5 transition-colors focus-within:border-acc focus-within:bg-acc/5',
            error ? 'border-bad' : 'border-line hover:border-mute',
          )}
        >
          {icon && <span className="text-mute">{icon}</span>}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-err` : undefined}
            className="min-w-0 flex-1 border-0 bg-transparent py-1.5 text-sm text-fg outline-none placeholder:text-mute disabled:opacity-50"
            {...rest}
          />
          {trailing}
        </div>
      </MagicOutline>
      {error && (
        <span id={`${inputId}-err`} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
});
