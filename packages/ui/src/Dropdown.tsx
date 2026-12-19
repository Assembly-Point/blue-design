/**
 * Dropdown.tsx: a button that opens a small menu of actions.
 *
 * Where it lives: packages/ui, the shared kit imported from @blue-design/ui by every app. It is the
 * compact way to put several related actions behind one control, such as a "More" menu.
 *
 * What it gives you: a labelled trigger (with an optional icon and a chevron) and a list of
 * items, each with an id, a label, an optional icon, a danger flag for destructive actions,
 * an optional disabled flag, and an onSelect handler. align chooses which edge of the trigger the
 * menu opens from.
 *
 * Worth knowing: it follows the WAI-ARIA menu button pattern with real DOM focus. Opening (click,
 * Enter, Space, ArrowDown) focuses the first item, ArrowUp on the trigger focuses the last. Inside,
 * ArrowUp/ArrowDown wrap, Home/End jump, a typed letter jumps to the next label starting with it,
 * Enter/Space choose. Escape and choosing return focus to the trigger; Tab closes and moves on;
 * an outside click closes without stealing focus. Items use a roving tabindex, so only the focused
 * one is a tab stop. data-active marks the highlighted row for styling (hover or focus). Disabled
 * items are aria-disabled and skipped by the keys. The menu is plain markup, not a portal.
 */
import { ChevronDown } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { Button } from './Button';
import { cn } from './cn';
import { edgeIndex, matchIndex, stepIndex } from './menuKeys';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  /** Shown but not choosable: aria-disabled, skipped by the arrow keys and typeahead. */
  disabled?: boolean;
  onSelect: () => void;
}

export interface DropdownProps {
  label: string;
  icon?: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
}

/** How long a pause ends a typeahead word, in ms. */
const TYPEAHEAD_RESET_MS = 700;

export function Dropdown({ label, icon, items, align = 'left' }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const itemEls = useRef<(HTMLButtonElement | null)[]>([]);
  // Which item to focus once the menu has rendered; set by whatever opened it.
  const startAt = useRef(0);
  const typed = useRef({ text: '', at: 0 });
  const listId = useId();

  const trigger = () => root.current?.querySelector<HTMLButtonElement>('button[aria-haspopup]');

  const focusItem = (i: number) => {
    if (i < 0) return;
    setActive(i);
    itemEls.current[i]?.focus();
  };

  const openAt = (edge: 'first' | 'last') => {
    startAt.current = edgeIndex(items, edge);
    setActive(startAt.current);
    setOpen(true);
  };

  // Focus lands inside the menu only after it is rendered.
  useEffect(() => {
    if (open) itemEls.current[startAt.current]?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // Closing here must not move focus: the user clicked somewhere else on purpose.
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger()?.focus();
  };

  const choose = (item: DropdownItem) => {
    if (item.disabled) return;
    close();
    item.onSelect();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const inMenu = (e.target as HTMLElement).closest('[role="menu"]') !== null;
    if (!inMenu) {
      // Enter and Space reach onClick natively; only the arrows need handling on the trigger.
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openAt(e.key === 'ArrowDown' ? 'first' : 'last');
      } else if (e.key === 'Escape' && open) setOpen(false);
      return;
    }
    const cur = itemEls.current.indexOf(e.target as HTMLButtonElement);
    // Any non-typing key ends the current typeahead word.
    if (e.key.length > 1 || e.key === ' ') typed.current.text = '';
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focusItem(stepIndex(items, cur, 1));
        return;
      case 'ArrowUp':
        e.preventDefault();
        focusItem(stepIndex(items, cur, -1));
        return;
      case 'Home':
        e.preventDefault();
        focusItem(edgeIndex(items, 'first'));
        return;
      case 'End':
        e.preventDefault();
        focusItem(edgeIndex(items, 'last'));
        return;
      case 'Enter':
      case ' ': {
        // Chosen here rather than left to the button's native click, so the choice does not depend
        // on how the platform synthesises a click from a key (and fires exactly once).
        e.preventDefault();
        const item = items[cur];
        if (item) choose(item);
        return;
      }
      case 'Escape':
        e.preventDefault();
        close();
        return;
      case 'Tab':
        // Focus the trigger first so the browser's Tab continues from it, not from a removed node.
        setOpen(false);
        trigger()?.focus();
        return;
    }
    if (e.key.length === 1 && e.key !== ' ') {
      const now = Date.now();
      const t = typed.current;
      t.text = now - t.at > TYPEAHEAD_RESET_MS ? e.key : t.text + e.key;
      t.at = now;
      // Repeating one letter cycles through its matches; a longer word searches from the current row.
      const first = t.text.charAt(0);
      const repeated = t.text.length > 1 && [...t.text].every((c) => c === first);
      const found = matchIndex(
        items,
        repeated ? first : t.text,
        t.text.length > 1 && !repeated ? cur - 1 : cur,
      );
      if (found >= 0) {
        e.preventDefault();
        focusItem(found);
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
        onClick={() => (open ? close() : openAt('first'))}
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
          aria-label={label}
          className={cn(
            'blue-design-glass-surface absolute z-40 mt-1 min-w-48 list-none rounded-blue-design p-1',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {items.map((item, i) => (
            <button
              key={item.id}
              ref={(el) => {
                itemEls.current[i] = el;
              }}
              type="button"
              role="menuitem"
              tabIndex={i === active ? 0 : -1}
              aria-disabled={item.disabled || undefined}
              data-active={i === active ? '' : undefined}
              onMouseEnter={() => !item.disabled && setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => choose(item)}
              className={cn(
                'blue-design-menu-item flex w-full cursor-pointer items-center gap-2 rounded-blue-design-sm border-0 px-2.5 py-1.5 text-left text-sm',
                item.danger ? 'text-bad' : 'text-fg',
                item.disabled && 'cursor-not-allowed opacity-50',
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
