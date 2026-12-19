/**
 * Sheet.tsx: the popup panel for forms, details and confirmations.
 *
 * Where it lives: packages/feedback. It is the feedback kit's version of a dialog, and it
 * follows the Blue Design rule "popups over page changes": the task opens on top of the page.
 *
 * What it gives you: <Sheet open onClose title placement="bottom|centered"> renders into a
 * portal. On phones "bottom" slides up from the edge (the thumb-friendly choice), and
 * "centered" is a classic dialog. It traps focus while open, gives focus back to the
 * trigger on close, and the Android back button closes it instead of leaving the app.
 *
 * Worth knowing: these behaviours come from the hooks in hooks.ts (useFocusTrap,
 * useFocusRestore, useBackToClose). Keep them when you restyle the sheet.
 */
import { inertOutside } from '@blue-design/core/inert';
import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useFeedbackT } from './catalog';
import { useBackToClose, useFocusRestore, useFocusTrap, useInertOthers } from './hooks';
import { Btn, cx, surface } from './ui';

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** `bottom` slides up on phones, `centered` is a classic dialog. */
  placement?: 'bottom' | 'centered';
  /** Close on the browser Back button. Default true. */
  backToClose?: boolean;
}

/** Overlay with focus moved in, Tab trapped, Escape and Back closing, focus restored to the opener. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  placement = 'bottom',
  backToClose = true,
}: SheetProps) {
  const t = useFeedbackT();
  const panel = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  // Declared before useFocusRestore so its cleanup runs first: focus cannot return to an inert opener.
  // The page behind leaves the accessibility tree too, not only the tab order.
  useEffect(() => {
    if (!open || !overlay.current) return;
    return inertOutside(overlay.current);
  }, [open]);
  useBackToClose(open && backToClose, onClose);
  useFocusRestore(open, panel);
  useFocusTrap(open, panel);
  useInertOthers(open, panel);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div
      ref={overlay}
      className={cx(
        'fixed inset-0 z-50 flex justify-center bg-black/40',
        placement === 'bottom' ? 'items-end sm:items-center' : 'items-center',
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label={t('Feedback.Sheet.Close.Label')}
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cx(
          surface,
          'relative w-full max-w-md p-4 shadow-2xl',
          placement === 'bottom' ? 'rounded-t-2xl sm:rounded-2xl' : 'mx-3 rounded-2xl',
        )}
      >
        <div className="mb-3 flex items-center gap-2">
          <h2 className="flex-1 text-base font-semibold">{title}</h2>
          <Btn
            iconOnly
            aria-label={t('Feedback.Sheet.Close.Label')}
            icon={<X className="size-4" aria-hidden />}
            onClick={onClose}
            className="border-transparent"
          />
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
