/**
 * FileInput.tsx: the shared file picker field, with a label, a button, the chosen file names
 * and an error line.
 *
 * Where it lives: packages/ui, next to Input. Use it when a person picks files from a form.
 * For drag and drop and conversion, use FileDropZone from ./files instead.
 *
 * What it gives you: a real native `<input type="file">` (so the file dialog, keyboard and
 * screen readers work as the browser built them), visually hidden, with a themed button that
 * opens it. The label is linked to the input, the chosen names are listed, and the error is
 * read together with the field.
 *
 * Worth knowing: the native input stays in the tab order (it is only clipped, not
 * display:none), so focus lands on it and the button shows the focus ring through
 * `peer-focus-visible`. Uncontrolled: the browser owns the files; read them in onFiles.
 */
import { forwardRef, type InputHTMLAttributes, type ReactNode, useId, useState } from 'react';
import { cn } from './cn';

export interface FileInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue'> {
  /** Visible and accessible name. Required. */
  label: string;
  /** Text of the button that opens the file dialog. */
  buttonLabel: string;
  /** Shown while nothing is chosen (for example "No file chosen"). */
  emptyLabel?: string;
  icon?: ReactNode;
  error?: string;
  /** Called with the chosen files (an empty array when the choice is cleared). */
  onFiles?: (files: File[]) => void;
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { label, buttonLabel, emptyLabel, icon, error, onFiles, onChange, className, id, ...rest },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  const errId = `${inputId}-err`;
  const [names, setNames] = useState<string[]>([]);

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span className="text-sm font-medium">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={ref}
          id={inputId}
          type="file"
          aria-label={label}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            setNames(files.map((file) => file.name));
            onFiles?.(files);
            onChange?.(event);
          }}
          className="peer sr-only"
          {...rest}
        />
        {/* The label is the button: clicking it opens the native dialog through htmlFor. */}
        <label
          htmlFor={inputId}
          className={cn(
            'blue-design-field inline-flex cursor-pointer items-center gap-2 rounded-blue-design-sm border bg-bg px-3 py-1.5 text-sm font-medium text-fg transition-colors hover:border-mute peer-focus-visible:border-acc peer-focus-visible:bg-acc/5 peer-disabled:cursor-not-allowed peer-disabled:opacity-(--ap-disabled-opacity)',
            error ? 'border-bad' : 'border-field',
          )}
        >
          {icon && <span aria-hidden>{icon}</span>}
          {buttonLabel}
        </label>
        <span className="min-w-0 break-words text-sm text-mute" aria-live="polite">
          {names.length > 0 ? names.join(', ') : emptyLabel}
        </span>
      </div>
      {error && (
        <span id={errId} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
});
