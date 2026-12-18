/**
 * NodeMenuDropdown.tsx: one menu button with a popup list of actions (File, Edit).
 *
 * Context: NodeFileMenu.tsx puts two of these at the start of the node editor toolbar row.
 * What it renders: a button that opens a role="menu" list, each item with an icon and a label.
 * Below 640 px the button is icon-only (the label stays in aria-label and title).
 * The list is portalled to the body with position fixed, so the toolbar's horizontal scroll
 * never clips it, and it is clamped inside the viewport on phones.
 * Keyboard: Enter or Space opens the list and focuses the first item; arrow keys move; Escape
 * closes and returns focus to the button; Tab leaves the menu. Pointer clicks outside close it.
 */
import { ChevronDown } from 'lucide-react';
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

export interface DropdownItem {
  id: string;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  /** Shown only when the item is a file action that needs a separator above it. */
  separatorBefore?: boolean;
}

/** Gap kept between the list and the viewport edge. */
const EDGE = 8;

const triggerCls =
  'apc-focus inline-flex min-h-11 shrink-0 items-center gap-1.5 sm:min-h-8 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] px-2.5 text-sm text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';
const panelCls =
  'fixed z-50 min-w-52 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-1 text-[var(--ap-text)] shadow-lg';
const itemCls =
  'apc-focus flex min-h-[var(--ap-menu-row,36px)] w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';

/** Under the trigger, its left edge clamped so the whole list stays inside the viewport. */
function placeList(trigger: HTMLElement, list: HTMLElement): { top: number; left: number } {
  const r = trigger.getBoundingClientRect();
  const width = Math.min(list.offsetWidth, window.innerWidth - EDGE * 2);
  const left = Math.max(EDGE, Math.min(r.left, window.innerWidth - width - EDGE));
  return { top: r.bottom + 4, left };
}

export function NodeMenuDropdown({
  label,
  icon,
  items,
  onPick,
}: {
  label: string;
  icon: ReactNode;
  items: DropdownItem[];
  onPick: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!wrap.current?.contains(target) && !list.current?.contains(target)) setOpen(false);
    };
    const resize = () => setOpen(false);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', resize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    if (trigger.current && list.current) setPos(placeList(trigger.current, list.current));
    list.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    e.stopPropagation();
    const btns = [
      ...(list.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []),
    ];
    if (btns.length === 0) return;
    const at = btns.indexOf(document.activeElement as HTMLButtonElement);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    btns[(at + step + btns.length) % btns.length]?.focus();
  };

  const panel = open ? (
    <div
      ref={list}
      role="menu"
      aria-label={label}
      className={panelCls}
      style={{
        top: pos?.top ?? 0,
        left: pos?.left ?? 0,
        maxWidth: `calc(100vw - ${EDGE * 2}px)`,
        visibility: pos ? 'visible' : 'hidden',
      }}
      onKeyDown={onKey}
    >
      {items.map((it) => (
        <div key={it.id}>
          {it.separatorBefore && <hr className="my-1 border-[var(--ap-border)]" />}
          <button
            type="button"
            role="menuitem"
            disabled={it.disabled}
            className={`${itemCls} ${it.danger ? 'text-[var(--ap-danger,var(--ap-text))]' : ''}`}
            onClick={() => {
              setOpen(false);
              trigger.current?.focus();
              onPick(it.id);
            }}
          >
            <span aria-hidden="true" className="inline-flex">
              {it.icon}
            </span>
            {it.label}
          </button>
        </div>
      ))}
    </div>
  ) : null;

  return (
    <div ref={wrap} className="contents">
      <button
        ref={trigger}
        type="button"
        className={triggerCls}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
        <span className="hidden sm:inline">{label}</span>
        <ChevronDown aria-hidden="true" size={14} className="hidden sm:block" />
      </button>
      {panel && createPortal(panel, document.body)}
    </div>
  );
}
