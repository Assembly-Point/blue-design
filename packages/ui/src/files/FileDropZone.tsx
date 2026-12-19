import { FileUp, Upload } from 'lucide-react';
import { type ReactNode, useRef } from 'react';
import { cn } from '../cn';
import { Spinner } from '../Spinner';
import { type UseFileDropOptions, useFileDrop } from './useFileDrop';

export interface FileDropZoneProps extends Omit<UseFileDropOptions, 'target'> {
  /** 'area' is a clickable box; 'page' takes drops anywhere and shows an overlay while dragging. */
  scope?: 'area' | 'page';
  /** Visible text. Pass translated strings; there are no built-in defaults. */
  label: ReactNode;
  /** Shown instead of the label while a valid drag is over the target. */
  dropLabel?: ReactNode;
  /** Shown while a drag with no accepted type is over the target. */
  invalidLabel?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** Drop zone for one area or the whole page, with click or Enter to browse (area scope). */
export function FileDropZone({
  scope = 'area',
  label,
  dropLabel,
  invalidLabel,
  icon,
  className,
  ...options
}: FileDropZoneProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const { dragging, invalid, busy, open } = useFileDrop({
    ...options,
    target: scope === 'page' ? 'page' : ref,
  });
  const text = dragging ? (invalid ? (invalidLabel ?? label) : (dropLabel ?? label)) : label;
  const glyph = busy ? (
    <Spinner />
  ) : (
    (icon ?? (dragging ? <FileUp size={20} /> : <Upload size={20} />))
  );

  if (scope === 'page') {
    if (!dragging) return null;
    return (
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'fixed inset-0 z-50 flex items-center justify-center gap-3 border-4 border-dashed text-lg font-medium pointer-events-none',
          invalid ? 'border-bad bg-bad/10 text-bad' : 'border-acc bg-bg/70 text-acc',
          className,
        )}
        style={{ backdropFilter: 'blur(var(--ap-backdrop-blur, 6px))' }}
      >
        {glyph}
        {text}
      </div>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      disabled={options.disabled}
      aria-busy={busy || undefined}
      onClick={open}
      className={cn(
        'flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center',
        dragging && invalid
          ? 'border-bad bg-bad/10 text-bad'
          : dragging
            ? 'border-acc bg-acc/10 text-acc'
            : 'border-line text-fg hover:border-acc hover:text-acc active:bg-acc/10',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      {glyph}
      <span>{text}</span>
    </button>
  );
}
