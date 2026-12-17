/**
 * ContextMenu.tsx: the right-click, long-press and three-dot menus, drawn in three shapes
 *
 * Context: APDS promises right-click menus on desktop and a comfortable equivalent on touch. The
 * same list of actions (from the command registry, see logic.ts) must open as a floating menu at
 * the pointer, as a bottom sheet on a phone, or as a visible three-dot button for people who
 * cannot discover a right-click. This file draws all three from the same MenuItem list.
 * What it implements: useContextMenu() handles the open state and the trigger (pointer position
 * or long press). FloatingMenu is placed with clampToViewport so it never leaves the screen, and it
 * uses roving focus with arrow keys, opens submenus, and returns focus to the opener on Escape.
 * SheetMenu is the full-width phone variant, and KebabMenu is the inline three-dot button. MenuList
 * draws the rows, and Kbd shows a shortcut in the platform's own keys (Cmd on Mac, Ctrl elsewhere).
 * Gotcha: a row marked danger is drawn in the danger colour, and a disabled row stays visible but
 * cannot be chosen.
 */
import { ChevronRight, EllipsisVertical } from 'lucide-react';
import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type KeyboardEvent as RKeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { MSG, pick } from './i18n';
import { clampToViewport, type MenuItem } from './logic';
import { comboParts, isMac } from './shortcuts';
import { btnStyle, font, kbdStyle, overlayStyle, panelStyle, T } from './tokens';

const rowStyle = (active: boolean, danger?: boolean, disabled?: boolean): CSSProperties => ({
  ...font,
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: '100%',
  minHeight: 36,
  padding: '0 10px',
  border: 0,
  borderRadius: 6,
  background: active ? `color-mix(in srgb, ${T.fg} 12%, transparent)` : 'transparent',
  color: danger ? T.bad : T.fg,
  opacity: disabled ? 0.45 : 1,
  fontSize: 14,
  textAlign: 'left',
  cursor: disabled ? 'default' : 'pointer',
});

export function Kbd({ combo }: { combo: string }) {
  return (
    <span style={{ display: 'inline-flex', gap: 3 }}>
      {comboParts(combo, isMac()).map((p) => (
        <kbd key={p} style={kbdStyle}>
          {p}
        </kbd>
      ))}
    </span>
  );
}

interface ListProps {
  items: MenuItem[];
  onClose: () => void;
  /** Called for Escape inside a submenu or ArrowLeft to go back one level. */
  onBack?: () => void;
  autoFocus?: boolean;
  label?: string;
  style?: CSSProperties;
}

/** Menu with roving tabindex, arrow/Home/End/typeahead keys and submenus opening to the right. */
export function MenuList({ items, onClose, onBack, autoFocus = true, label, style }: ListProps) {
  const [active, setActive] = useState(0);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const typed = useRef({ s: '', t: 0 });

  const focusAt = useCallback((i: number) => {
    setActive(i);
    refs.current[i]?.focus();
  }, []);

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  const enabled = (i: number) => !items[i]?.disabled;
  const step = (from: number, dir: 1 | -1) => {
    for (let n = 1; n <= items.length; n++) {
      const i = (from + dir * n + items.length * 2) % items.length;
      if (enabled(i)) return i;
    }
    return from;
  };

  const activate = (it: MenuItem, i: number) => {
    if (it.disabled) return;
    if (it.children) {
      setOpenSub(it.id);
      return;
    }
    onClose();
    it.run?.();
    void i;
  };

  const onKey = (e: RKeyboardEvent) => {
    const it = items[active];
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focusAt(step(active, 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        focusAt(step(active, -1));
        break;
      case 'Home':
        e.preventDefault();
        focusAt(step(-1, 1));
        break;
      case 'End':
        e.preventDefault();
        focusAt(step(items.length, -1));
        break;
      case 'ArrowRight':
        if (it?.children) {
          e.preventDefault();
          setOpenSub(it.id);
        }
        break;
      case 'ArrowLeft':
        if (onBack) {
          e.preventDefault();
          e.stopPropagation();
          onBack();
        }
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        if (openSub) setOpenSub(null);
        else if (onBack) onBack();
        else onClose();
        break;
      case 'Tab':
        e.preventDefault();
        onClose();
        break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
          const now = Date.now();
          const t = typed.current;
          t.s = now - t.t > 700 ? e.key.toLowerCase() : t.s + e.key.toLowerCase();
          t.t = now;
          const i = items.findIndex((x) => !x.disabled && x.label.toLowerCase().startsWith(t.s));
          if (i >= 0) focusAt(i);
        }
    }
  };

  return (
    <div
      role="menu"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKey}
      style={{ ...panelStyle, padding: 4, minWidth: 220, maxWidth: 'min(320px, 94vw)', ...style }}
    >
      {items.map((it, i) => (
        <div key={it.id} style={{ position: 'relative' }}>
          {it.separatorBefore && (
            <hr
              aria-hidden
              style={{ border: 0, borderTop: `1px solid ${T.line}`, margin: '4px 0' }}
            />
          )}
          <button
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="menuitem"
            aria-haspopup={it.children ? 'menu' : undefined}
            aria-expanded={it.children ? openSub === it.id : undefined}
            aria-disabled={it.disabled || undefined}
            tabIndex={i === active ? 0 : -1}
            onMouseEnter={() => {
              setActive(i);
              setOpenSub(it.children ? it.id : null);
            }}
            onFocus={() => setActive(i)}
            onClick={() => activate(it, i)}
            style={rowStyle(i === active, it.danger, it.disabled)}
          >
            <it.icon size={16} aria-hidden style={{ flex: 'none' }} />
            <span style={{ flex: 1 }}>{it.label}</span>
            {it.shortcut && <Kbd combo={it.shortcut} />}
            {it.children && <ChevronRight size={14} aria-hidden style={{ color: T.mute }} />}
          </button>
          {it.children && openSub === it.id && (
            <Submenu
              items={it.children}
              onClose={onClose}
              onBack={() => {
                setOpenSub(null);
                refs.current[i]?.focus();
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function Submenu({ items, onClose, onBack }: Omit<ListProps, 'autoFocus'>) {
  const ref = useRef<HTMLDivElement>(null);
  const [flip, setFlip] = useState({ left: false, up: false });
  useLayoutEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setFlip({ left: r.right > window.innerWidth - 4, up: r.bottom > window.innerHeight - 4 });
  }, []);
  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        top: flip.up ? 'auto' : -4,
        bottom: flip.up ? -4 : 'auto',
        ...(flip.left ? { right: '100%' } : { left: '100%' }),
        zIndex: 2,
      }}
    >
      <MenuList items={items} onClose={onClose} onBack={onBack} />
    </div>
  );
}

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
      style={{
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        zIndex: 2000,
        visibility: pos.ready ? 'visible' : 'hidden',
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
    <div style={{ ...overlayStyle, zIndex: 2000 }} onPointerDown={onClose} role="presentation">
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
}

/** Variant 3: inline kebab button that opens the menu under itself, flipping at the edges. */
export function KebabMenu({ items, label, lang = 'en' }: KebabProps) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState({ x: 0, y: 0 });
  const close = useCallback(() => setOpen(false), []);
  const text = label ?? pick(MSG.more, lang);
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
        style={{ ...btnStyle, width: 36, padding: 0, justifyContent: 'center' }}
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
