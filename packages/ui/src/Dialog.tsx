import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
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
}

/** Popup over the page (native <dialog>: focus trap, Escape and backdrop come for free). */
export function Dialog({ open, onClose, title, children, footer, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape already closes the native dialog
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        'm-auto w-[min(32rem,92vw)] rounded-apds border border-line bg-panel p-0 text-fg shadow-2xl',
        'apds-dialog',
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
              aria-label="Close"
              className="-mr-3"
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
