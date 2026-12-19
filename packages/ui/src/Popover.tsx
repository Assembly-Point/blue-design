/**
 * Popover.tsx: a small floating panel that opens from a trigger.
 *
 * Where it lives: packages/ui, the shared kit imported from @blue-design/ui. It is the one place
 * that knows how a panel is placed, dismissed and focused, so a colour picker, a filter box or a
 * help card does not copy that logic again.
 *
 * What it gives you: <Popover trigger={(p) => <Button {...p}>Open</Button>} label="Filters">
 * content</Popover>. The trigger is a render function that receives aria-expanded, aria-controls,
 * aria-haspopup and onClick, so it composes with any element (Button does not take a ref prop).
 * open, defaultOpen and onOpenChange work controlled or not. placement is 'bottom-start' (default),
 * 'bottom', 'top-start' or 'top', and the panel flips to the other side when there is no room.
 *
 * Worth knowing: the panel is a role="dialog" drawn in a portal on <body> (or inside the open
 * modal <dialog> that holds the trigger, because a modal makes the rest of the page inert), placed
 * from the trigger's screen rectangle and re-placed on scroll and resize. Focus moves into it on
 * open. Escape closes it, stops there (an enclosing Dialog stays open) and returns focus to the
 * trigger. A press outside closes it without taking focus back.
 */
import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from './cn';
import { type FloatingPosition, placeFloating } from './placement';

export type PopoverPlacement = 'bottom-start' | 'bottom' | 'top-start' | 'top';

/** What the trigger element must spread so the popover can open from it. */
export interface PopoverTriggerProps {
  'aria-haspopup': 'dialog';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onClick: () => void;
}

export interface PopoverProps {
  trigger: (props: PopoverTriggerProps) => ReactElement;
  children: ReactNode;
  /** The panel's accessible name. Give this or labelledBy. */
  label?: string;
  /** The id of an element inside the panel that names it. */
  labelledBy?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: PopoverPlacement;
  className?: string;
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function Popover({
  trigger,
  children,
  label,
  labelledBy,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  placement = 'bottom-start',
  className,
}: PopoverProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<FloatingPosition | null>(null);
  const id = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const measure = useCallback(() => {
    const a = anchor.current?.getBoundingClientRect();
    const p = panel.current?.getBoundingClientRect();
    if (!a || !p) return;
    setPos(
      placeFloating(
        a,
        { width: window.innerWidth, height: window.innerHeight },
        { width: p.width, height: p.height },
        placement.startsWith('top') ? 'top' : 'bottom',
        placement.endsWith('start') ? 'start' : 'center',
      ),
    );
  }, [placement]);

  useLayoutEffect(() => {
    if (open) measure();
    else setPos(null);
  }, [open, measure]);

  useEffect(() => {
    if (!open) return;
    // Capture on scroll: any scrolling ancestor moves the trigger, not only the window.
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [open, measure]);

  // Focus moves in once the panel is measured: before that it is visibility:hidden, and a hidden
  // element cannot take focus, so focusing on the first render silently left focus on the trigger.
  const placed = pos !== null;
  useEffect(() => {
    if (!open || !placed) return;
    const p = panel.current;
    (p?.querySelector<HTMLElement>(FOCUSABLE) ?? p)?.focus();
  }, [open, placed]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Captured and stopped so Escape closes the popover and not the dialog it sits in.
      e.stopPropagation();
      e.preventDefault();
      setOpen(false);
      (anchor.current?.firstElementChild as HTMLElement | null)?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!anchor.current?.contains(t) && !panel.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('pointerdown', onDown, true);
    };
  }, [open, setOpen]);

  const host = (anchor.current?.closest('dialog[open]') as HTMLElement | null) ?? document.body;

  return (
    <>
      <span ref={anchor} className="inline-flex">
        {trigger({
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          'aria-controls': open ? id : undefined,
          onClick: () => setOpen(!open),
        })}
      </span>
      {open &&
        createPortal(
          <div
            ref={panel}
            id={id}
            role="dialog"
            tabIndex={-1}
            aria-label={label}
            aria-labelledby={labelledBy}
            className={cn(
              'blue-design-glass-surface fixed rounded-blue-design p-3 text-sm text-fg outline-none',
              className,
            )}
            style={{
              zIndex: 'var(--ap-z-dropdown)',
              left: pos?.left ?? 0,
              top: pos?.top ?? 0,
              // Hidden until measured, so the first paint is never at the wrong place.
              visibility: pos ? 'visible' : 'hidden',
            }}
          >
            {children}
          </div>,
          host,
        )}
    </>
  );
}
