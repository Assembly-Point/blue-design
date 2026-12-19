/**
 * Hierarchy.tsx: a scene outliner, a flat list of named objects with search, keyboard and a clear selection.
 *
 * Context: the list of objects in a 3D scene or a builder, where a person picks one to edit it in the
 * Inspector. Tree.tsx handles nested outlines with drag and drop; this one is for a flat list of things
 * that a scene or a canvas can select by id.
 * What it implements: each row shows an icon in a tinted tile, the name, and an optional short tag
 * (for example "Static" or "Dynamic"). The selected row gets an accent bar and a tinted background. A
 * search field filters the rows, and the arrow keys, Home and End move the selection. When the selection
 * changes from outside (a click in the 3D view), the row scrolls into view.
 * Gotcha: it stores nothing. The caller owns the items and the selection, and gets every change through
 * onSelect, so the same id can select the object in a 3D view or a canvas at the same time.
 */
import type { LucideIcon } from 'lucide-react';
import { Box, Search, X } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useMemo, useState } from 'react';
import { useDataT } from './catalog';
import { filterHierarchy, nextHierarchyId } from './hierarchy-model';

export interface HierarchyRow {
  id: string;
  label: string;
  /** Icon shown in the tile. Defaults to a box. */
  icon?: LucideIcon;
  /** Any CSS colour for the tile, such as the object's own colour. */
  tone?: string;
  /** A short tag on the right, such as "Static". Keep it to one or two words. */
  meta?: string;
}

export interface HierarchyProps {
  items: HierarchyRow[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  /** Heading above the list. Defaults to the package's "Hierarchy" label. */
  title?: string;
  className?: string;
}

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export function Hierarchy({
  items,
  selectedId = null,
  onSelect,
  title,
  className,
}: HierarchyProps) {
  const t = useDataT();
  const base = useId();
  const [query, setQuery] = useState('');
  const visible = useMemo(() => filterHierarchy(items, query), [items, query]);

  // A selection made in the 3D view can be off screen in a long list: bring its row into view.
  useEffect(() => {
    if (!selectedId) return;
    document
      .getElementById(`${base}-${selectedId}`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId, base]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = nextHierarchyId(
      visible.map((r) => r.id),
      selectedId,
      e.key,
    );
    if (next === null) return;
    e.preventDefault();
    onSelect(next);
  };

  return (
    <section
      aria-label={title ?? t('Data.Tree.Hierarchy.Label')}
      className={cx('flex h-full min-h-0 flex-col bg-panel', className)}
    >
      <header className="flex items-center gap-2 px-3 pt-3 pb-2">
        <h2 className="m-0 text-xs font-semibold tracking-wider text-mute">
          {title ?? t('Data.Tree.Hierarchy.Label')}
        </h2>
        <span className="ml-auto text-xs text-mute tabular-nums">
          {t('Data.Hierarchy.Count.Label', { count: items.length })}
        </span>
      </header>

      <div className="px-3 pb-2">
        <label className="flex items-center gap-2 rounded-blue-design-sm border border-line bg-bg px-2.5 focus-within:border-acc">
          <Search aria-hidden size={14} className="shrink-0 text-mute" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('Data.Hierarchy.Search.Placeholder')}
            aria-label={t('Data.Hierarchy.Search.Label')}
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-fg outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t('Data.Hierarchy.Clear.Label')}
              className="grid size-6 cursor-pointer place-items-center rounded-blue-design-sm border-0 bg-transparent text-mute hover:text-acc hover:bg-ap-hover active:bg-ap-press"
            >
              <X aria-hidden size={14} />
            </button>
          )}
        </label>
      </div>

      <div
        role="listbox"
        aria-label={title ?? t('Data.Tree.Hierarchy.Label')}
        aria-activedescendant={selectedId ? `${base}-${selectedId}` : undefined}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="min-h-0 flex-1 overflow-y-auto px-2 pb-2 outline-none focus-visible:ring-1 focus-visible:ring-acc"
      >
        {visible.length === 0 && (
          <p className="m-0 px-2 py-6 text-center text-sm text-mute">
            {items.length === 0 ? t('Data.Hierarchy.Empty') : t('Data.Hierarchy.NoMatch')}
          </p>
        )}
        {visible.map((row) => {
          const selected = row.id === selectedId;
          const Icon = row.icon ?? Box;
          return (
            <button
              key={row.id}
              id={`${base}-${row.id}`}
              type="button"
              role="option"
              aria-selected={selected}
              tabIndex={-1}
              onClick={() => onSelect(row.id)}
              className={cx(
                'relative flex w-full cursor-pointer items-center gap-2.5 rounded-blue-design-sm border-0 px-2 py-1.5 text-left text-sm transition-colors',
                selected
                  ? 'bg-acc/15 text-fg'
                  : 'bg-transparent text-fg hover:bg-fg/5 active:bg-fg/10',
              )}
            >
              {selected && (
                <span
                  aria-hidden
                  className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-acc"
                />
              )}
              <span
                aria-hidden
                className="grid size-7 shrink-0 place-items-center rounded-blue-design-sm"
                style={{
                  color: row.tone ?? 'var(--ap-text-muted)',
                  background: `color-mix(in srgb, ${row.tone ?? 'var(--ap-text-muted)'} 18%, transparent)`,
                }}
              >
                <Icon size={15} />
              </span>
              <span className={cx('min-w-0 flex-1 truncate', selected && 'font-medium')}>
                {row.label}
              </span>
              {row.meta && (
                <span className="shrink-0 rounded-full border border-line px-2 py-0.5 text-[11px] text-mute">
                  {row.meta}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
