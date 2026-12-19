/**
 * FileInput.tsx: a form field that picks one or several files and lists them, each with a remove button.
 *
 * Where it lives: packages/ui/src/files, next to FileDropZone. Imported from @blue-design/ui.
 * Use FileDropZone for a big drop target; use FileInput inside a form, where it sits in a row of
 * fields with the same label, box, error line and focus ring as Input and Select.
 *
 * What it gives you: <FileInput label="Photo" buttonLabel="Choose" emptyLabel="No file"
 * removeLabel={(n) => `Remove ${n}`} files={files} onChange={setFiles} accept="image/*" />.
 * It is controlled: files is the list, onChange gets the next list. Files refused for their type, their
 * size (maxSize, bytes) or the count (maxFiles) go to onReject, so the caller can say why.
 *
 * Worth knowing: the native <input type="file"> stays in the page (hidden) and the Button opens it,
 * so the system picker, camera choice on phones and accept filter all stay native. The input is
 * cleared after each pick, so picking the same file again after removing it still fires.
 */
import { useLocale } from '@blue-design/i18n/core';
import { FileText, Upload, X } from 'lucide-react';
import { type ReactNode, useId, useRef } from 'react';
import { Button } from '../Button';
import { cn } from '../cn';
import { type Accept, acceptAttr } from './accept';
import { formatFileSize, type PickRejection, pickFiles } from './pickFiles';

export interface FileInputProps {
  label: string;
  /** Text of the button that opens the picker, for example "Choose a file". */
  buttonLabel: string;
  /** Shown in the box while no file is chosen. */
  emptyLabel: string;
  /** Screen-reader name of a file's remove button. */
  removeLabel: (fileName: string) => string;
  files: readonly File[];
  onChange: (files: File[]) => void;
  onReject?: (rejected: PickRejection<File>[]) => void;
  accept?: Accept;
  multiple?: boolean;
  /** Largest file in bytes. */
  maxSize?: number;
  /** Most files kept in multiple mode. */
  maxFiles?: number;
  /** Lets a phone open the camera directly ('user' front, 'environment' back). */
  capture?: 'user' | 'environment';
  error?: string;
  disabled?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function FileInput({
  label,
  buttonLabel,
  emptyLabel,
  removeLabel,
  files,
  onChange,
  onReject,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  capture,
  error,
  disabled,
  icon,
  className,
}: FileInputProps) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const { locale } = useLocale();
  const describedBy = [`${id}-list`, error ? `${id}-err` : ''].filter(Boolean).join(' ');

  const onPick = (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    if (inputRef.current) inputRef.current.value = '';
    if (picked.length === 0) return;
    const result = pickFiles(files, picked, { accept, multiple, maxSize, maxFiles });
    if (result.rejected.length) onReject?.(result.rejected);
    const changed =
      result.files.length !== files.length || result.files.some((f, i) => f !== files[i]);
    if (changed) onChange(result.files);
  };

  return (
    <div
      role="group"
      aria-labelledby={`${id}-label`}
      className={cn('flex flex-col gap-1', className)}
    >
      <span id={`${id}-label`} className="text-sm font-medium">
        {label}
      </span>
      <div
        className={cn(
          'blue-design-field flex flex-wrap items-center gap-2 rounded-blue-design-sm border bg-bg p-1.5 transition-colors focus-within:border-acc focus-within:bg-acc/5',
          error ? 'border-bad' : 'border-field',
          !error && !disabled && 'hover:border-mute',
        )}
      >
        <input
          ref={inputRef}
          id={`${id}-input`}
          type="file"
          hidden
          tabIndex={-1}
          accept={acceptAttr(accept)}
          multiple={multiple}
          capture={capture}
          disabled={disabled}
          onChange={(e) => onPick(e.currentTarget.files)}
        />
        <Button
          type="button"
          icon={icon ?? <Upload className="size-4" aria-hidden />}
          disabled={disabled}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          onClick={() => inputRef.current?.click()}
        >
          {buttonLabel}
        </Button>
        {files.length === 0 ? (
          <span id={`${id}-list`} className="px-1 text-sm text-mute">
            {emptyLabel}
          </span>
        ) : (
          <ul id={`${id}-list`} className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
            {files.map((file, i) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}`}
                className="flex min-w-0 items-center gap-2 text-sm"
              >
                <FileText className="size-4 shrink-0 text-mute" aria-hidden />
                <span className="min-w-0 flex-1 break-all">{file.name}</span>
                <span className="shrink-0 tabular-nums text-mute">
                  {formatFileSize(file.size, locale)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={<X className="size-4" aria-hidden />}
                  aria-label={removeLabel(file.name)}
                  disabled={disabled}
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      {error && (
        <span id={`${id}-err`} className="text-sm text-bad">
          {error}
        </span>
      )}
    </div>
  );
}
