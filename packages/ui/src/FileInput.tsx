/**
 * FileInput.tsx: the shared file picker field, with a required label, an error line and an
 * accept filter that applies to what the person picks.
 *
 * Where it lives: packages/ui, next to Input and Textarea. Use it for any upload: a photo, a
 * document, a settings file. For dropping files onto an area, use FileDropZone instead; it
 * can still be paired with this field for a plain "choose a file" button.
 *
 * What it gives you: a native <input type="file"> styled like the other fields, with its label
 * linked to it and the error line read by screen readers. The native button keeps keyboard
 * and assistive-technology support. accept takes the same tokens as the rest of the files
 * toolkit ('.pdf', 'image/*', or a list). Files that do not match are removed and reported
 * through onReject, so the caller never sees a file it did not ask for.
 *
 * Worth knowing: a browser file input cannot be given a value, so the field is uncontrolled.
 * Pass a key to remount it when you need to clear the selection. Colour changes only on
 * hover and focus; the field never changes size.
 */
import { type ChangeEvent, forwardRef, type InputHTMLAttributes, useId } from 'react';
import { cn } from './cn';
import { type Accept, acceptAttr, matchesAccept } from './files/accept';

export interface FileInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'accept' | 'onChange' | 'value'> {
  /** Visible and accessible name. Required. */
  label: string;
  /** Allowed types, for example '.pdf', 'image/*' or ['.png', '.jpg']. Empty takes everything. */
  accept?: Accept;
  /** Allow picking more than one file. */
  multiple?: boolean;
  error?: string;
  /** Called with the files that matched accept. An empty list means the selection was cleared. */
  onChange?: (files: File[]) => void;
  /** Called with the files the person picked that did not match accept. */
  onReject?: (files: File[]) => void;
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { label, accept, multiple = false, error, onChange, onReject, className, id, disabled, ...rest },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;

  const handle = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.currentTarget.files ?? []);
    const accepted = picked.filter((f) => matchesAccept(f, accept));
    const rejected = picked.filter((f) => !matchesAccept(f, accept));
    if (rejected.length) onReject?.(rejected);
    onChange?.(accepted);
  };

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        type="file"
        accept={acceptAttr(accept)}
        multiple={multiple}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-err` : undefined}
        onChange={handle}
        className={cn(
          'blue-design-field block w-full min-w-0 rounded-blue-design-sm border bg-bg text-sm text-fg transition-colors',
          'file:mr-3 file:cursor-pointer file:rounded-blue-design-sm file:border-0 file:bg-acc/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-fg',
          'hover:file:bg-acc/20 focus-visible:border-acc focus-visible:bg-acc/5 disabled:opacity-(--ap-disabled-opacity)',
          error ? 'border-bad' : 'border-field',
          !error && !disabled && 'hover:border-mute',
        )}
        {...rest}
      />
      {error && (
        <span id={`${inputId}-err`} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
});
