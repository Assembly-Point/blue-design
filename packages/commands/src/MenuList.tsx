import { ChevronRight } from 'lucide-react';
import {
  type CSSProperties,
  type KeyboardEvent as RKeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useHeldKeys } from './heldKeys';
import type { MenuItem } from './logic';
import { comboParts, isMac } from './shortcuts';
import { font, kbdStyle, panelStyle, T } from './tokens';

const kbdDown: CSSProperties = { background: T.acc, borderColor: T.acc, color: T.bg };

const rowStyle = (active: boolean, danger?: boolean, disabled?: boolean): CSSProperties => ({
  ...font,
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  width: '100%',
  // 36 px compact rows with a mouse; responsive.css sets --ap-menu-row to 44 px on touch and phones.
  minHeight: 'var(--ap-menu-row, 36px)',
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

/** Key caps of a shortcut. Each cap takes the accent colour while its key is held down. */
export function Kbd({ combo }: { combo: string }) {
  const held = useHeldKeys();
  return (
    <span style={{ display: 'inline-flex', gap: 3 }}>
      {comboParts(combo, isMac()).map((p) => (
        <kbd
          key={p}
          data-down={held.has(p) || undefined}
          style={held.has(p) ? { ...kbdStyle, ...kbdDown } : kbdStyle}
        >
          {p}
        </kbd>
      ))}
    </span>
  );
}

export interface ListProps {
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

  // Start on the first row that can be chosen, so a disabled first row is never the highlighted one.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once when the menu opens
  useEffect(() => {
    if (!autoFocus) return;
    const first = items.findIndex((it) => !it.disabled);
    focusAt(Math.max(first, 0));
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
      style={{
        ...panelStyle,
        padding: 4,
        minWidth: 220,
        maxWidth: 'min(320px, 94vw)',
        maxHeight: 'calc(100dvh - 24px)',
        overflowY: 'auto',
        ...style,
      }}
    >
      {items.map((it, i) => (
        <div key={it.id} style={{ position: 'relative' }}>
          {it.separatorBefore && (
            <hr
              aria-hidden
              style={{ border: 0, borderTop: `1px solid ${T.line}`, margin: '4px 0' }}
            />
          )}
          {it.heading && (
            <div
              aria-hidden
              style={{
                padding: '6px 10px 3px',
                color: T.mute,
                fontSize: 11,
                fontWeight: 600,
                userSelect: 'none',
              }}
            >
              {it.heading}
            </div>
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
