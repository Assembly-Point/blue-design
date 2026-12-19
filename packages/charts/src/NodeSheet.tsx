import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useT } from './catalog';

/** Drag distance, in px, past which a dragged sheet closes. */
const DISMISS_PX = 80;

/** True below 768 px, where the node inspector becomes a bottom sheet. */
export function useNarrow(): boolean {
  const query = '(max-width: 767px)';
  const [narrow, setNarrow] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia(query).matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow;
}

/**
 * Bottom sheet over the canvas on phones. Escape, the close button or a drag down closes it.
 * Focus moves into the sheet on open and returns to whatever had it before (the node, or the
 * Inspect button) on close. Content scrolls; the sheet never takes more than 60 percent of the height.
 */
export function NodeSheet({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const t = useT();
  const closeRef = useRef<HTMLButtonElement>(null);
  const dragFrom = useRef<number | null>(null);
  const dragDy = useRef(0);
  const [dy, setDy] = useState(0);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      if (before?.isConnected) before.focus();
    };
  }, [open]);

  if (!open) return null;
  return (
    <section
      role="dialog"
      aria-label={title}
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[60vh] flex-col rounded-t-[var(--ap-radius-md)] border-t border-[var(--ap-border)] bg-[var(--ap-bg)] shadow-lg"
      style={{ transform: dy ? `translateY(${dy}px)` : undefined }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div
        aria-hidden="true"
        className="flex shrink-0 cursor-grab touch-none justify-center py-2"
        onPointerDown={(e) => {
          dragFrom.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (dragFrom.current === null) return;
          dragDy.current = Math.max(0, e.clientY - dragFrom.current);
          setDy(dragDy.current);
        }}
        onPointerUp={() => {
          const closing = dragDy.current > DISMISS_PX;
          dragFrom.current = null;
          dragDy.current = 0;
          setDy(0);
          if (closing) onClose();
        }}
      >
        <span className="h-1 w-10 rounded-full bg-[var(--ap-border)]" />
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 px-3 pb-2">
        <h2 className="m-0 text-base font-semibold text-[var(--ap-text)]">{title}</h2>
        <button
          ref={closeRef}
          type="button"
          aria-label={t('Charts.NodeEditor.Inspector.Close')}
          title={t('Charts.NodeEditor.Inspector.Close')}
          onClick={onClose}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--ap-radius-md)] border-0 bg-transparent text-[var(--ap-text-muted)] hover:text-[var(--ap-text)] active:bg-[var(--ap-press)]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
    </section>
  );
}
