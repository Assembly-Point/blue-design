import { inertOutside } from '@blue-design/core/inert';
import { type RefObject, useEffect, useRef } from 'react';

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Focus handling for a hand-rolled modal: focus moves in when it opens, Tab stays inside it,
 * Escape closes it, and focus returns to the control that opened it.
 *
 * Why not a native <dialog>: the builder styles its own popups. Escape is captured on the
 * document so the builder's Escape shortcut (deselect) does not also run while the popup is open.
 */
export function useModalFocus<T extends HTMLElement>(
  open: boolean,
  onClose: () => void,
): RefObject<T | null> {
  const ref = useRef<T | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const card = ref.current;
    const items = () => (card ? Array.from(card.querySelectorAll<HTMLElement>(FOCUSABLE)) : []);

    // The page behind leaves the accessibility tree too, not only the tab order, so a screen
    // reader's virtual cursor cannot wander into it while the popup is open.
    const restoreInert = card ? inertOutside(card) : () => {};
    items()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab' || !card) return;
      const all = items();
      const first = all[0];
      const last = all[all.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      const outside = !(active instanceof Node) || !card.contains(active);
      if (e.shiftKey && (active === first || outside)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || outside)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      // Give the page back before focusing the opener: an inert control cannot take focus.
      restoreInert();
      if (opener?.isConnected) opener.focus();
    };
  }, [open]);

  return ref;
}
