/**
 * FileInput.tsx: the shared file picker, with a required label, a button, the names of the chosen
 * files and an error line.
 *
 * Where it lives: packages/ui, next to Input and Select. Use it in a form that uploads or attaches
 * a file (an image, a document, a CSV). For dragging files onto an area, build that on top of this
 * component, so the keyboard path still works.
 *
 * What it gives you: a real input type="file", so the browser's own picker, its accept filter and
 * multiple selection all work. The native input is visually hidden and the button beside it is a
 * styled label, so the focus ring follows the button. The field's label names the input; the chosen
 * file names are announced politely when they change. onChange receives a plain array of File.
 *
 * Worth knowing: the component keeps the names it shows, not the files. Read the files from the
 * array passed to onChange, and clear them in your form state when the user needs to start again.
 */
import { useId, useState } from 'react';
import { useUiT } from './catalog';
import { cn } from './cn';

export interface FileInputProps {
  /** Visible and accessible name. Required. */
  label: string;
  /** Comma-separated types or extensions, for example "image/*" or ".csv,.txt". */
  accept?: string;
  multiple?: boolean;
  /** Called with the chosen files, every time the selection changes. */
  onChange?: (files: File[]) => void;
  /** Optional line under the label, linked to the input for screen readers. */
  description?: string;
  /** Error message; marks the field as invalid. */
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function FileInput({
  label,
  accept,
  multiple = false,
  onChange,
  description,
  error,
  disabled = false,
  className,
}: FileInputProps) {
  const t = useUiT();
  const auto = useId();
  const inputId = `${auto}-input`;
  const labelId = `${auto}-label`;
  const descId = `${auto}-desc`;
  const errId = `${auto}-err`;
  const describedBy = [description ? descId : null, error ? errId : null].filter(Boolean).join(' ');
  const [names, setNames] = useState<string[]>([]);

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <span id={labelId} className="text-sm font-medium">
        {label}
      </span>
      {description && (
        <span id={descId} className="text-sm text-mute">
          {description}
        </span>
      )}
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className="peer sr-only"
          onChange={(event) => {
            const files = Array.from(event.currentTarget.files ?? []);
            setNames(files.map((file) => file.name));
            onChange?.(files);
          }}
        />
        <label
          htmlFor={inputId}
          className={cn(
            'inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-blue-design-sm border border-field bg-bg px-3 text-sm font-medium text-fg transition-colors sm:min-h-8',
            'hover:enabled:border-mute active:bg-fg/10',
            'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-acc',
            error && 'border-bad',
            disabled && 'cursor-not-allowed opacity-(--ap-disabled-opacity)',
          )}
        >
          {/* The label text is hidden from screen readers: the input is named by the field label above. */}
          <span aria-hidden="true">
            {multiple ? t('Ui.FileInput.ChooseMany.Action') : t('Ui.FileInput.Choose.Action')}
          </span>
        </label>
        <span aria-live="polite" className="min-w-0 break-words text-sm text-mute">
          {names.length > 0 ? names.join(', ') : t('Ui.FileInput.None.Label')}
        </span>
      </div>
      {error && (
        <span id={errId} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
}
