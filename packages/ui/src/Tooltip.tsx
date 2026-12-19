/**
 * Tooltip.tsx: a short text that explains a control on hover or keyboard focus.
 *
 * Where it lives: packages/ui, the shared kit imported from @blue-design/ui. It replaces the
 * title attribute, which keyboard and touch users never see.
 *
 * What it gives you: <Tooltip content="Copy the link"><Button .../></Tooltip>. It wraps one
 * element and gives it aria-describedby while the tooltip is shown. It appears after about 400 ms
 * of hover (at once when another tooltip was shown a moment ago, so sweeping a toolbar feels
 * smooth) and at once on keyboard focus. side is 'top' (default) or 'bottom' and flips when
 * there is no room.
 *
 * Worth knowing: it follows WCAG 1.4.13. Escape hides it without moving focus, the pointer can
 * move onto the tooltip without it closing, and it stays until hover or focus leaves. A tap does
 * not show it: touch has no hover, so put the meaning in a visible label as well. Nothing is
 * animated, so reduced motion needs no special case. The tooltip is drawn in a portal on <body>
 * (or inside the open modal <dialog> around the child).
 */
import {
  cloneElement,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { cn } from './cn';
import { type FloatingPosition, placeFloating, type Side } from './placement';

const SHOW_DELAY_MS = 400;
/** Leaving the child gives the pointer this long to reach the tooltip before it closes. */
const HIDE_GRACE_MS = 120;
/** A tooltip shown this recently makes the next one appear without the delay. */
const WARM_MS = 500;

// Shared on purpose: "another tooltip was just shown" is a fact about the whole page.
let lastHiddenAt = Number.NEGATIVE_INFINITY;

export interface TooltipProps {
  content: ReactNode;
  /** One element that can take aria-describedby (a button, a link, an input). */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  side?: Side;
  className?: string;
}

export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const [shown, setShown] = useState(false);
  const [pos, setPos] = useState<FloatingPosition | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLSpanElement>(null);
  const showTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hovering = useRef(false);
  const focused = useRef(false);
  const id = useId();

  const clear = useCallback(() => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
  }, []);

  const hide = useCallback(() => {
    clear();
    setShown((was) => {
      if (was) lastHiddenAt = Date.now();
      return false;
    });
  }, [clear]);

  const show = () => {
    clear();
    setShown(true);
  };

  useEffect(() => clear, [clear]);

  const measure = useCallback(() => {
    const a = anchor.current?.getBoundingClientRect();
    const t = tip.current?.getBoundingClientRect();
    if (!a || !t) return;
    setPos(
      placeFloating(
        a,
        { width: window.innerWidth, height: window.innerHeight },
        { width: t.width, height: t.height },
        side,
        'center',
      ),
    );
  }, [side]);

  useLayoutEffect(() => {
    if (shown) measure();
    else setPos(null);
  }, [shown, measure]);

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      // Only while a tooltip is up does Escape belong to it; focus stays where it is.
      e.stopPropagation();
      hide();
    };
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [shown, measure, hide]);

  const enter = (e: ReactPointerEvent) => {
    if (e.pointerType === 'touch') return;
    hovering.current = true;
    clear();
    if (shown) return;
    const warm = Date.now() - lastHiddenAt < WARM_MS;
    if (warm) show();
    else showTimer.current = setTimeout(show, SHOW_DELAY_MS);
  };

  const leave = () => {
    hovering.current = false;
    clear();
    if (focused.current) return;
    hideTimer.current = setTimeout(hide, HIDE_GRACE_MS);
  };

  const onFocus = (e: FocusEvent) => {
    // A mouse click also focuses a button; only keyboard focus should open the tooltip.
    let visible = true;
    try {
      visible = (e.target as HTMLElement).matches(':focus-visible');
    } catch {
      // Older engines do not know :focus-visible; showing is the safe default.
    }
    if (!visible) return;
    focused.current = true;
    show();
  };

  const onBlur = () => {
    focused.current = false;
    if (!hovering.current) hide();
  };

  const host = (anchor.current?.closest('dialog[open]') as HTMLElement | null) ?? document.body;

  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: forwards hover and focus from the child it wraps */}
      <span
        ref={anchor}
        className="inline-flex"
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {cloneElement(children, { 'aria-describedby': shown ? id : undefined })}
      </span>
      {shown &&
        createPortal(
          <span
            ref={tip}
            id={id}
            role="tooltip"
            onPointerEnter={() => {
              hovering.current = true;
              clear();
            }}
            onPointerLeave={leave}
            className={cn(
              'blue-design-glass-surface fixed w-max max-w-64 rounded-blue-design-sm px-2 py-1 text-xs text-fg',
              className,
            )}
            style={{
              zIndex: 'var(--ap-z-dropdown)',
              left: pos?.left ?? 0,
              top: pos?.top ?? 0,
              visibility: pos ? 'visible' : 'hidden',
            }}
          >
            {content}
          </span>,
          host,
        )}
    </>
  );
}
