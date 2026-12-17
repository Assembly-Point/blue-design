import { type Dispatch, type SetStateAction, useEffect } from 'react';

/**
 * Window capture runs before the Ctrl+K listeners of the palette variants shown in the gallery,
 * so only this palette opens.
 */
export function useCtrlKToggle(setOpen: Dispatch<SetStateAction<boolean>>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setOpen((o) => !o);
      }
    };
    addEventListener('keydown', onKey, true);
    return () => removeEventListener('keydown', onKey, true);
  }, [setOpen]);
}

/** The phone drawer closes on Escape and when the screen grows to the desktop layout. */
export function useMobileMenuDismiss(open: boolean, setOpen: (v: boolean) => void) {
  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia('(min-width: 768px)');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onWide = () => wide.matches && setOpen(false);
    addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open, setOpen]);
}
