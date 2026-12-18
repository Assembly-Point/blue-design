/**
 * NodeMenus.tsx: the popups of the node editor: right-click menus and the add-node panel.
 *
 * Context: NodeEditor.tsx opens these on top of the graph (popups over the page, never a page change).
 * What it renders: ContextMenu (a list of actions for a canvas, node, wire or pin) and AddNodePanel
 * (a searchable list of the node library, filtered by filterLibrary). Both are keyboard usable:
 * arrow keys move, Enter picks, Escape closes. Keys never reach the graph underneath.
 * Gotcha: both are positioned in px inside the graph's own box, so the parent must be `relative`.
 */
import { Plus, Search, X } from 'lucide-react';
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { useT } from './catalog';
import { filterLibrary, type LibraryItem } from './graphModel';

const panel =
  'absolute z-10 rounded-[var(--ap-radius-md)] border border-[var(--ap-border)] bg-[var(--ap-surface)] p-1 text-[var(--ap-text)] shadow-lg';
const row =
  'apc-focus flex min-h-[var(--ap-menu-row,36px)] w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm enabled:hover:bg-[var(--ap-border)] disabled:opacity-40';

export interface MenuItem {
  id: string;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
  danger?: boolean;
}

/** Move focus between buttons with the arrow keys; every key stops at the menu. */
function arrowFocus(e: KeyboardEvent<HTMLElement>, root: HTMLElement | null) {
  e.stopPropagation();
  if (!root || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
  e.preventDefault();
  const items = [...root.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  if (items.length === 0) return;
  const at = items.indexOf(document.activeElement as HTMLButtonElement);
  const step = e.key === 'ArrowDown' ? 1 : -1;
  items[(at + step + items.length) % items.length]?.focus();
}

/** Right-click menu. Escape or a pick closes it; the first enabled action gets focus. */
export function ContextMenu({
  x,
  y,
  label,
  items,
  onPick,
  onClose,
}: {
  x: number;
  y: number;
  label: string;
  items: MenuItem[];
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
  }, []);
  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      className={`${panel} min-w-44`}
      style={{ left: x, top: y }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
          return;
        }
        arrowFocus(e, ref.current);
      }}
    >
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="menuitem"
          disabled={it.disabled}
          className={`${row} ${it.danger ? 'text-[var(--ap-danger,var(--ap-text))]' : ''}`}
          onClick={() => onPick(it.id)}
        >
          <span aria-hidden="true" className="inline-flex w-4 justify-center">
            {it.icon}
          </span>
          {it.label}
        </button>
      ))}
    </div>
  );
}

/** Searchable node library. Enter adds the highlighted entry; Escape or X closes it. */
export function AddNodePanel({
  x,
  y,
  library,
  onPick,
  onClose,
}: {
  x: number;
  y: number;
  library: LibraryItem[];
  onPick: (item: LibraryItem) => void;
  onClose: () => void;
}) {
  const t = useT();
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const shown = filterLibrary(library, query);
  const current = Math.min(at, Math.max(0, shown.length - 1));

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={t('Charts.NodeEditor.Add.Label')}
      className={`${panel} w-64`}
      style={{ left: x, top: y }}
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        } else if (e.key === 'Enter') {
          e.stopPropagation();
          e.preventDefault();
          const pick = shown[current];
          if (pick) onPick(pick);
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.stopPropagation();
          e.preventDefault();
          const step = e.key === 'ArrowDown' ? 1 : -1;
          setAt((c) => (shown.length ? (c + step + shown.length) % shown.length : 0));
        } else e.stopPropagation();
      }}
    >
      <div className="flex items-center gap-1 pb-1">
        <span
          aria-hidden="true"
          className="inline-flex w-5 justify-center text-[var(--ap-text-muted)]"
        >
          <Search size={14} />
        </span>
        <input
          // biome-ignore lint/a11y/noAutofocus: the popup opens to be typed into
          autoFocus
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          aria-label={t('Charts.NodeEditor.Add.Search.Label')}
          placeholder={t('Charts.NodeEditor.Add.Search.Label')}
          className="min-w-0 flex-1 rounded border border-[var(--ap-border)] bg-[var(--ap-bg)] px-2 py-1 text-sm text-[var(--ap-text)]"
        />
        <button
          type="button"
          className={`${row} w-auto`}
          aria-label={t('Charts.NodeEditor.Close.Label')}
          onClick={onClose}
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <div
        role="listbox"
        aria-label={t('Charts.NodeEditor.Add.Label')}
        className="max-h-56 overflow-auto"
      >
        {shown.length === 0 && (
          <p className="px-2 py-1.5 text-xs text-[var(--ap-text-muted)]">
            {t('Charts.NodeEditor.Add.Empty')}
          </p>
        )}
        {shown.map((it, i) => (
          <button
            key={`${it.category}-${it.label}`}
            type="button"
            role="option"
            aria-selected={i === current}
            className={`${row} ${i === current ? 'bg-[var(--ap-border)]' : ''}`}
            onClick={() => onPick(it)}
          >
            <Plus size={14} aria-hidden="true" />
            <span className="flex-1">{it.label}</span>
            <span className="text-xs text-[var(--ap-text-muted)]">{it.category}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
