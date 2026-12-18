/**
 * Dropdown.tsx: a button that opens a small menu of actions.
 *
 * Where it lives: packages/ui, the shared kit imported from @blue-design/ui by every app. It is the
 * compact way to put several related actions behind one control, such as a "More" menu.
 *
 * What it gives you: a labelled trigger (with an optional icon and a chevron) and a list of
 * items, each with an id, a label, an optional icon, a danger flag for destructive actions,
 * and an onSelect handler. align chooses which edge of the trigger the menu opens from.
 *
 * Worth knowing: the arrow and Escape keys are handled on the wrapper, so keyboard users can
 * move through the menu without a mouse. The menu is plain markup, not a portal.
 */
import { ChevronDown } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button';
import { cn } from './cn';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

export interface DropdownProps {
  label: string;
  icon?: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
}

export function Dropdown({ label, icon, items, align = 'left' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const choose = (item: DropdownItem) => {
    setOpen(false);
    item.onSelect();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(0);
      } else setActive((a) => (a + 1) % items.length);
    } else if (open && e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a - 1 + items.length) % items.length);
    } else if (open && e.key === 'Enter') {
      const item = items[active];
      if (item) {
        e.preventDefault();
        choose(item);
      }
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: keyboard handling for the menu button inside
    <div ref={root} className="relative inline-block" onKeyDown={onKeyDown}>
      <Button
        icon={icon}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => {
          setOpen((o) => !o);
          setActive(0);
        }}
      >
        <span className="inline-flex items-center gap-2">
          {label}
          <ChevronDown className="size-4 shrink-0" aria-hidden />
        </span>
      </Button>
      {open && (
        <div
          id={listId}
          role="menu"
          className={cn(
            'blue-design-glass-surface absolute z-40 mt-1 min-w-48 list-none rounded-blue-design p-1',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              aria-current={i === active ? 'true' : undefined}
              data-active={i === active ? '' : undefined}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => choose(item)}
              className={cn(
                'blue-design-menu-item flex w-full cursor-pointer items-center gap-2 rounded-blue-design-sm border-0 px-2.5 py-1.5 text-left text-sm',
                item.danger ? 'text-bad' : 'text-fg',
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
