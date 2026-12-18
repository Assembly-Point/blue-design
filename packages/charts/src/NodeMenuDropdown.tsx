/**
 * NodeMenuDropdown.tsx: one menu button with a popup list of actions (File, Edit).
 *
 * Context: NodeFileMenu.tsx puts two of these in the node editor toolbar.
 * What it renders: a button that opens a role="menu" list, each item with an icon and a label.
 * Keyboard: Enter or Space opens the list and focuses the first item; arrow keys move; Escape
 * closes and returns focus to the button; Tab leaves the menu. Pointer clicks outside close it.
 */
import { ChevronDown } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';

export interface DropdownItem {
  id: string;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  /** Shown only when the item is a file action that needs a separator above it. */
  separatorBefore?: boolean;
}

const triggerCls =
  'apc-focus inline-flex min-h-8 items-center gap-1.5 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] px-2.5 text-sm text-[var(--ap-text)] enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';
const panelCls =
  'absolute left-0 top-full z-20 mt-1 min-w-52 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-1 text-[var(--ap-text)] shadow-lg';
const itemCls =
  'apc-focus flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';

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
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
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

  return (
    <div ref={wrap} className="relative">
      <button
        ref={trigger}
        type="button"
        className={triggerCls}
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
        {label}
        <ChevronDown aria-hidden="true" size={14} />
      </button>
      {open && (
        <div ref={list} role="menu" aria-label={label} className={panelCls} onKeyDown={onKey}>
          {items.map((it) => (
            <div key={it.id}>
              {it.separatorBefore && (
                <hr className="my-1 border-[var(--ap-border)]" />
              )}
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
      )}
    </div>
  );
}
