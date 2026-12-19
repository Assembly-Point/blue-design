/**
 * EconomyBadge.tsx: the always-visible badge that tells the user economy mode is on
 * Adaptive performance quietly lowers effects (blur, shadows, 3D, polling) when a device struggles.
 * The user must always be able to see that it happened and get to the controls, so this file provides the badge.
 * EconomyBadge is a small status chip shown while the page runs in economy mode, and it calls onOpen when clicked.
 * EconomyButton is the same idea as a button, for toolbars where a chip would be too loud.
 * Both read the live mode through the useAdaptive hook, so they update the moment the controller changes mode.
 * Keep the badge text and icon consistent with BatteryLeaf, which is the single source of the economy icon.
 * The panel opens in Pop: a dialog under the button on desktop, and a full-screen sheet on phones.
 */

import { inertOutside } from '@blue-design/core/inert';
import { X } from 'lucide-react';
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { BatteryLeaf } from './BatteryLeaf';
import { currentLang, msg } from './catalog';
import { useAdaptive } from './hooks';
import { AdaptivePerformancePanel } from './Panel';

/** Shows only while economy is active. Click opens the panel. */
export function EconomyBadge({ onOpen }: { onOpen?: () => void }) {
  const s = useAdaptive();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const lang = currentLang();
  if (s.mode !== 'economy') return null;
  return (
    <span ref={anchor} style={{ display: 'inline-block' }}>
      <button
        type="button"
        className="blue-design-econ"
        aria-expanded={onOpen ? undefined : open}
        aria-label={msg('Adaptive.Badge.Label', lang)}
        onClick={() => (onOpen ? onOpen() : setOpen((o) => !o))}
      >
        <BatteryLeaf size={18} />
        <span>{msg('Adaptive.Badge.Economy.Title', lang)}</span>
      </button>
      {open && !onOpen && <Pop anchor={anchor} onClose={() => setOpen(false)} />}
    </span>
  );
}

/** Top bar icon button: always there, tinted while economy is on. Opens the panel in a popover. */
export function EconomyButton({ onOpen }: { onOpen?: () => void }) {
  const s = useAdaptive();
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const lang = currentLang();
  const on = s.mode === 'economy';
  return (
    <span ref={anchor} style={{ display: 'inline-block' }}>
      <button
        type="button"
        className="blue-design-econ blue-design-econ--icon"
        aria-pressed={on}
        aria-expanded={onOpen ? undefined : open}
        aria-label={msg('Adaptive.Button.Open.Label', lang)}
        title={msg('Adaptive.Button.Open.Label', lang)}
        onClick={() => (onOpen ? onOpen() : setOpen((o) => !o))}
      >
        <BatteryLeaf size={20} />
      </button>
      {open && !onOpen && <Pop anchor={anchor} onClose={() => setOpen(false)} />}
    </span>
  );
}

/**
 * The panel dialog. It renders in a portal so no header (blur, transform) can trap it: on desktop CSS
 * pins it under the button using the measured position, and on phones CSS makes it fill the screen.
 */
function Pop({
  onClose,
  anchor,
}: {
  onClose: () => void;
  anchor: RefObject<HTMLElement | null>;
}): ReactNode {
  const lang = currentLang();
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<React.CSSProperties | undefined>();
  const close = useRef(onClose);
  close.current = onClose;

  // Desktop placement: next to the button, on the side with more room, never outside the viewport.
  useLayoutEffect(() => {
    const measure = () => {
      const r = anchor.current?.getBoundingClientRect();
      if (!r) return;
      const gap = 8;
      const edge = 12;
      const width = Math.min(640, window.innerWidth - edge * 2);
      const left = Math.max(edge, Math.min(r.left, window.innerWidth - width - edge));
      const below = window.innerHeight - r.bottom;
      const opensDown = below >= r.top;
      const room = (opensDown ? below : r.top) - gap - edge;
      setPlace({
        '--blue-design-adp-left': `${Math.round(left)}px`,
        '--blue-design-adp-top': opensDown ? `${Math.round(r.bottom + gap)}px` : 'auto',
        '--blue-design-adp-bottom': opensDown
          ? 'auto'
          : `${Math.round(window.innerHeight - r.top + gap)}px`,
        '--blue-design-adp-max': `${Math.max(240, Math.round(room))}px`,
      } as React.CSSProperties);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [anchor]);

  // Escape closes, focus goes into the dialog and comes back to the button, the page behind stops scrolling.
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    const scroll = document.body.style.overflow;
    const on = (e: KeyboardEvent) => e.key === 'Escape' && close.current();
    document.addEventListener('keydown', on);
    document.body.style.overflow = 'hidden';
    box.current?.focus();
    // The page behind leaves the accessibility tree too, not only the tab order.
    const layer = box.current?.parentElement;
    const restoreInert = layer ? inertOutside(layer) : () => {};
    return () => {
      restoreInert();
      document.removeEventListener('keydown', on);
      document.body.style.overflow = scroll;
      back?.focus?.();
    };
  }, []);

  const style = place;
  return createPortal(
    <div className="blue-design-adp__layer">
      <button
        type="button"
        className="blue-design-adp__scrim"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={box}
        className="blue-design-adp__pop"
        role="dialog"
        aria-modal="true"
        aria-label={msg('Adaptive.Panel.Title', lang)}
        tabIndex={-1}
        style={style}
      >
        <div className="blue-design-adp__bar">
          <span className="blue-design-adp__bar-title">{msg('Adaptive.Panel.Title', lang)}</span>
          <button
            type="button"
            className="blue-design-adp__btn blue-design-adp__close"
            aria-label={msg('Adaptive.Panel.Close.Action', lang)}
            title={msg('Adaptive.Panel.Close.Action', lang)}
            onClick={onClose}
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <AdaptivePerformancePanel />
      </div>
    </div>,
    document.body,
  );
}
