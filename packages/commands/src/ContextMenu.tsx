/**
 * ContextMenu.tsx: the right-click, long-press and three-dot menus, drawn in three shapes
 *
 * Context: Blue Design promises right-click menus on desktop and a comfortable equivalent on touch. The
 * same list of actions (from the command registry, see logic.ts) must open as a floating menu at
 * the pointer, as a bottom sheet on a phone, or as a visible three-dot button for people who
 * cannot discover a right-click. This file draws all three from the same MenuItem list.
 * What it implements: useContextMenu() handles the open state and the trigger (pointer position
 * or long press). FloatingMenu is placed with clampToViewport so it never leaves the screen, and it
 * uses roving focus with arrow keys, opens submenus, and returns focus to the opener on Escape.
 * SheetMenu is the full-width phone variant, and KebabMenu is the inline three-dot button, which
 * Arrow Down also opens. MenuList draws the rows, and Kbd shows a shortcut in the platform's keys.
 * Gotcha: a row marked danger is drawn in the danger colour, and a disabled row stays visible but
 * cannot be chosen.
 */
import { EllipsisVertical } from 'lucide-react';
import {
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { msg, useLang } from './i18n';
import { clampToViewport, type MenuItem } from './logic';
import { MenuList } from './MenuList';
import { btnStyle, overlayStyle, T } from './tokens';

export { Kbd, MenuList } from './MenuList';

/** Runs on mount and restores focus to the element that opened the menu when it unmounts. */
function useRestoreFocus(opener?: HTMLElement | null) {
  useEffect(() => {
    const el = opener ?? (document.activeElement as HTMLElement | null);
    return () => {
      if (el && 'focus' in el) el.focus({ preventScroll: true });
    };
  }, [opener]);
}

function useOutside(ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  useEffect(() => {
    const down = (e: Event) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const key = () => onClose();
    document.addEventListener('pointerdown', down, true);
    window.addEventListener('resize', key);
    window.addEventListener('blur', key);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      window.removeEventListener('resize', key);
      window.removeEventListener('blur', key);
    };
  }, [ref, onClose]);
}

export interface ContextMenuProps {
  items: MenuItem[];
  open: boolean;
  /** Pointer position in viewport pixels (floating variant). */
  x: number;
  y: number;
  onClose: () => void;
  /** Element to refocus on close, defaults to whatever had focus on open. */
  opener?: HTMLElement | null;
  title?: string;
}

/** Variant 1: floating menu at the pointer, clamped to the viewport. */
export function FloatingMenu({ items, open, x, y, onClose, opener, title }: ContextMenuProps) {
  if (!open) return null;
  return <FloatingInner {...{ items, x, y, onClose, opener, title }} open />;
}

function FloatingInner({ items, x, y, onClose, opener, title }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y, ready: false });
  useRestoreFocus(opener);
  useOutside(ref, onClose);
  useLayoutEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const c = clampToViewport(x, y, r.width, r.height, window.innerWidth, window.innerHeight);
    setPos({ ...c, ready: true });
  }, [x, y]);
  return (
    <div
      ref={ref}
      data-app-menu=""
      style={{
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        zIndex: 2000,
        // Hidden by opacity, not visibility: a visibility:hidden menu cannot take focus, so
        // arrow keys and Escape would not work until the pointer moved into it.
        opacity: pos.ready ? 1 : 0,
        pointerEvents: pos.ready ? 'auto' : 'none',
      }}
    >
      <MenuList items={items} onClose={onClose} label={title} />
    </div>
  );
}

/** Variant 2: bottom sheet, the natural choice on phones. Items are larger touch targets. */
export function SheetMenu({ items, open, onClose, opener, title }: ContextMenuProps) {
  if (!open) return null;
  return <SheetInner {...{ items, x: 0, y: 0, onClose, opener, title }} open />;
}

function SheetInner({ items, onClose, opener, title }: ContextMenuProps) {
  useRestoreFocus(opener);
  return (
    <div
      data-app-menu=""
      style={{ ...overlayStyle, zIndex: 2000 }}
      onPointerDown={onClose}
      role="presentation"
    >
      <div
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          padding: 8,
          paddingBottom: 'max(8px, env(safe-area-inset-bottom))',
        }}
      >
        <div
          style={{
            width: 36,
            height: 4,
            borderRadius: 2,
            background: T.line,
            margin: '0 auto 6px',
          }}
        />
        <MenuList
          items={flattenSub(items)}
          onClose={onClose}
          label={title}
          style={{ width: '100%', maxWidth: 'none', borderRadius: 16 }}
        />
      </div>
    </div>
  );
}

// A sheet has no room for flyouts: submenu entries are listed inline under their parent label.
function flattenSub(original: MenuItem[]): MenuItem[] {
  return original.flatMap((i) =>
    i.children ? i.children.map((c, n) => ({ ...c, separatorBefore: n === 0 })) : [i],
  );
}

export interface KebabProps {
  items: MenuItem[];
  label?: string;
  lang?: 'fr' | 'en';
  /** 44px square hit area, for a kebab that sits beside touch-sized controls. */
  touch?: boolean;
}

/** Variant 3: inline kebab button that opens the menu under itself, flipping at the edges. */
export function KebabMenu({ items, label, lang: forced, touch = false }: KebabProps) {
  const lang = useLang(forced);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const close = useCallback(() => setOpen(false), []);
  const text = label ?? msg('Commands.ContextMenu.More.Label', lang);
  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label={text}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          const r = btn.current?.getBoundingClientRect();
          if (r) setAt({ x: r.left, y: r.bottom + 4 });
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            btn.current?.click();
          }
        }}
        style={{
          ...btnStyle,
          width: touch ? 44 : 36,
          minHeight: touch ? 44 : 36,
          padding: 0,
          justifyContent: 'center',
        }}
      >
        <EllipsisVertical size={18} aria-hidden />
      </button>
      <FloatingMenu
        items={items}
        open={open}
        x={at.x}
        y={at.y}
        onClose={close}
        opener={btn.current}
      />
    </>
  );
}

export interface ContextTrigger {
  props: Pick<
    HTMLAttributes<HTMLElement>,
    'onContextMenu' | 'onTouchStart' | 'onTouchMove' | 'onTouchEnd' | 'onTouchCancel'
  >;
  open: boolean;
  x: number;
  y: number;
  close: () => void;
  opener: HTMLElement | null;
}

/** Right-click and 500 ms long-press (touch) opener. Spread `props` on the target element. */
export function useContextMenu(longPressMs = 500): ContextTrigger {
  const [state, setState] = useState({ open: false, x: 0, y: 0 });
  const opener = useRef<HTMLElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return {
    open: state.open,
    x: state.x,
    y: state.y,
    opener: opener.current,
    close: () => setState((s) => ({ ...s, open: false })),
    props: {
      onContextMenu: (e) => {
        e.preventDefault();
        opener.current = e.currentTarget as HTMLElement;
        setState({ open: true, x: e.clientX, y: e.clientY });
      },
      onTouchStart: (e) => {
        const t = e.touches[0];
        if (!t) return;
        const el = e.currentTarget as HTMLElement;
        start.current = { x: t.clientX, y: t.clientY };
        timer.current = window.setTimeout(() => {
          opener.current = el;
          setState({ open: true, x: start.current.x, y: start.current.y });
          navigator.vibrate?.(10);
        }, longPressMs);
      },
      onTouchMove: (e) => {
        const t = e.touches[0];
        if (t && Math.hypot(t.clientX - start.current.x, t.clientY - start.current.y) > 10)
          cancel();
      },
      onTouchEnd: cancel,
      onTouchCancel: cancel,
    },
  };
}

export type { ReactNode };
