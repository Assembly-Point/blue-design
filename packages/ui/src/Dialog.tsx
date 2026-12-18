/**
 * Dialog.tsx: the popup window used for confirmations, forms and side tasks.
 *
 * Where it lives: packages/ui, used by every app. The Blue Design rule is "popups over page
 * changes": a task opens here on top of the page instead of navigating away from it.
 *
 * What it gives you: a titled panel with a close button (the X), a body, and a footer for
 * actions. The footer is right-aligned and the primary action goes last, far right, with
 * room above it, as the popup rules in CLAUDE.md ask.
 *
 * Worth knowing: ui cannot import @blue-design/i18n (i18n depends on ui), so the close button's
 * accessible name comes from the page's <html lang> when closeLabel is not given.
 */
import { X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useEffect, useRef } from 'react';
import { Button } from './Button';
import { cn } from './cn';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Actions, always right-aligned with room above them. The primary action goes last (far right). */
  footer?: ReactNode;
  className?: string;
  /** Accessible name of the close button. Defaults to French or English from the page's `lang`. */
  closeLabel?: string;
  /** Wider popup for content such as an enlarged image. */
  wide?: boolean;
  /** Keys pressed anywhere inside the popup, including its header and footer buttons. */
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void;
}

/** The ui package cannot import @blue-design/i18n (it depends on ui), so the default follows `<html lang>`. */
function defaultCloseLabel(): string {
  if (typeof document === 'undefined') return 'Close';
  return document.documentElement.lang.toLowerCase().startsWith('fr') ? 'Fermer' : 'Close';
}

/** Popup over the page (native <dialog>: focus trap, Escape and backdrop come for free). */
export function Dialog({
  open,
  onClose,
  title,
  children,
  footer,
  className,
  closeLabel,
  wide = false,
  onKeyDown,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedOnBackdrop = useRef(false);
  const closedByProp = useRef(false);
  const label = closeLabel ?? defaultCloseLabel();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) {
      closedByProp.current = true;
      d.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={() => {
        // The native close event arrives after a close we caused ourselves: not a dismissal.
        if (closedByProp.current) {
          closedByProp.current = false;
          return;
        }
        onClose();
      }}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        pressedOnBackdrop.current = e.target === ref.current;
      }}
      onClick={(e) => {
        // A drag that starts in the panel (text selection, slider) and ends on the backdrop
        // also fires a click on the dialog: only a press that began on the backdrop closes it.
        const startedOutside = pressedOnBackdrop.current;
        pressedOnBackdrop.current = false;
        if (startedOutside && e.target === ref.current) onClose();
      }}
      className={cn(
        'm-auto rounded-blue-design p-0 text-fg',
        wide ? 'w-[min(64rem,96vw)]' : 'w-[min(32rem,92vw)]',
        'blue-design-dialog blue-design-glass-surface',
        className,
      )}
    >
      {open && (
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="m-0 text-lg font-semibold">{title}</h2>
            <Button
              variant="ghost"
              icon={<X className="size-4" />}
              aria-label={label}
              title={label}
              onClick={onClose}
            />
          </div>
          {children}
          {footer ? <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div> : null}
        </div>
      )}
    </dialog>
  );
}
