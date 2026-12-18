/**
 * CardGrid.tsx: the same data as a DataTable, shown as cards for phones and narrow panels.
 *
 * Context: @blue-design/data gives every list one data model (columns, rows, sort, search, filters) and
 * several views of it. A table is too wide for a phone, so CardGrid offers the card variant of
 * the same props: one column of cards on a phone, more as the width grows.
 * What it implements: CardGrid runs useDataTable, the shared state hook, and renders each row as
 * a card with its first visible column as the title. Its sort control mirrors the table headers,
 * so the two views stay in step. With `selectable`, cards become options of a listbox: click,
 * shift and ctrl selection, arrow keys to move, Enter to open, Ctrl+A to select all. The rules
 * are in grid-selection.ts.
 * Gotcha: because the state comes from the same hook, the search box and sort are shared with
 * the table, and the URL and saved preferences keep working unchanged.
 */
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { type KeyboardEvent, type MouseEvent, type ReactNode, useRef, useState } from 'react';
import { useDataT } from './catalog';
import {
  EMPTY_SELECTION,
  type GridKey,
  type GridSelection,
  keyboardMove,
  pointerSelect,
  pruneSelection,
  selectEverything,
  toggleFocused,
} from './grid-selection';
import { cellContent, IconButton, SearchBox } from './table-parts';
import { type DataTableProps, useDataTable } from './use-data-table';

export interface CardGridProps<T> extends DataTableProps<T> {
  /** Cards can be selected (click, shift, ctrl, arrow keys). Default false. */
  selectable?: boolean;
  /** Called with the card's row when the user presses Enter on it. */
  onOpen?: (row: T) => void;
  /** Called with the selected row ids, in display order, after every change. */
  onSelectionChange?: (ids: string[]) => void;
  /** Thumbnail at the top of the card (an image or any node). Cards without it stay text only. */
  media?: (row: T) => ReactNode;
  /** Small label over the thumbnail's top-right corner, e.g. a duration or a count. */
  badge?: (row: T) => ReactNode;
  /** Status dot before the title. The label is read by screen readers, not shown. */
  status?: (row: T) => CardStatus | undefined;
}

export interface CardStatus {
  tone: 'acc' | 'ok' | 'warn' | 'bad';
  label: string;
}

const DOT = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;

const GRID_KEYS: readonly string[] = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
];

/** How many cards share the first card's row, read from the layout (1 on a phone, more as it widens). */
function columnCount(list: HTMLElement | null): number {
  const items = list ? Array.from(list.children) : [];
  if (items.length === 0) return 1;
  const top = (items[0] as HTMLElement).offsetTop;
  return Math.max(1, items.filter((el) => (el as HTMLElement).offsetTop === top).length);
}

/** Card grid variant, mobile first: one column on a phone, more as the width allows. The sort control mirrors the table headers. */
export function CardGrid<T>(props: CardGridProps<T>) {
  const t = useDataT();
  const table = useDataTable(props);
  const { rowId, selectable = false, onOpen, onSelectionChange, media, badge, status } = props;
  const emptyText = props.emptyText ?? t('Data.Cards.Empty');
  const [first, ...rest] = table.visible;
  const sortable = table.ordered.filter((c) => c.sortable !== false);
  const Dir = !table.sort ? ArrowUpDown : table.sort.dir === 'asc' ? ArrowUp : ArrowDown;
  const ordered = table.processed.map(rowId);
  const [raw, setRaw] = useState<GridSelection>(EMPTY_SELECTION);
  const listRef = useRef<HTMLUListElement>(null);
  const sel = pruneSelection(raw, ordered);

  const update = (next: GridSelection) => {
    setRaw(next);
    onSelectionChange?.([...pruneSelection(next, ordered).selected]);
  };
  const focusCard = (id: string | null) => {
    if (id === null) return;
    const i = ordered.indexOf(id);
    const card = listRef.current?.children[i] as HTMLElement | undefined;
    card?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (!selectable) return;
    const key = e.key;
    if ((e.ctrlKey || e.metaKey) && key.toLowerCase() === 'a') {
      e.preventDefault();
      update(selectEverything(ordered));
      return;
    }
    if (GRID_KEYS.includes(key)) {
      e.preventDefault();
      const next = keyboardMove(
        sel,
        ordered,
        key as GridKey,
        columnCount(listRef.current),
        e.shiftKey,
      );
      update(next);
      focusCard(next.focus);
    } else if (key === ' ' || (key === 'Enter' && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      update(toggleFocused(sel, ordered));
    } else if (key === 'Enter' && sel.focus !== null && onOpen) {
      const row = table.processed.find((r) => rowId(r) === sel.focus);
      if (row) onOpen(row);
    }
  };
  const selectedCount = sel.selected.length;

  return (
    <section aria-label={`${props.id} cards`} className="text-fg">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <SearchBox value={table.query} onChange={table.setQuery} />
        <label className="flex items-center gap-1 text-xs text-mute">
          {t('Data.Cards.Sort.Label')}
          <select
            value={table.sort?.col ?? ''}
            onChange={(e) => e.target.value && table.toggleSort(e.target.value)}
            className="rounded-blue-design-sm border border-line bg-bg px-2 py-1.5 text-sm text-fg"
          >
            <option value="">{t('Data.Cards.Sort.None')}</option>
            {sortable.map((c) => (
              <option key={c.id} value={c.id}>
                {c.header}
              </option>
            ))}
          </select>
        </label>
        <IconButton
          icon={<Dir className="size-4" />}
          label={
            table.sort
              ? t('Data.Cards.Sort.Reverse.Label', { dir: table.sort.dir })
              : t('Data.Cards.Sort.Label')
          }
          disabled={!table.sort}
          onClick={() => table.sort && table.toggleSort(table.sort.col)}
        />
        {selectable && (
          <span className="ml-auto text-xs whitespace-nowrap text-mute" aria-live="polite">
            {t('Data.Cards.Selected.Count', { count: selectedCount })}
          </span>
        )}
      </div>
      <ul
        ref={listRef}
        {...(selectable ? { role: 'listbox', 'aria-multiselectable': true } : {})}
        onKeyDown={onKeyDown}
        className="grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3"
      >
        {table.processed.map((row) => {
          const id = rowId(row);
          const selected = sel.selected.includes(id);
          const isFocus = sel.focus === id || (sel.focus === null && ordered[0] === id);
          const st = status?.(row);
          return (
            <li
              key={id}
              {...(selectable
                ? {
                    role: 'option',
                    'aria-selected': selected,
                    tabIndex: isFocus ? 0 : -1,
                    onClick: (e: MouseEvent) =>
                      update(
                        pointerSelect(sel, ordered, id, {
                          shift: e.shiftKey,
                          toggle: e.ctrlKey || e.metaKey,
                        }),
                      ),
                    onDoubleClick: onOpen ? () => onOpen(row) : undefined,
                  }
                : {})}
              className="overflow-hidden rounded-blue-design border border-line bg-panel p-3 transition-colors hover:border-acc aria-selected:border-acc aria-selected:ring-1 aria-selected:ring-acc focus-visible:outline-2 focus-visible:outline-acc"
            >
              {media && (
                <div className="relative -mx-3 -mt-3 mb-3 aspect-video overflow-hidden bg-line">
                  {media(row)}
                  {badge && (
                    <span className="absolute top-2 right-2 rounded-blue-design-sm bg-bg px-1.5 py-0.5 text-xs text-fg">
                      {badge(row)}
                    </span>
                  )}
                </div>
              )}
              {first && (
                <div className="flex min-w-0 items-center gap-2">
                  {st && (
                    <span className={`size-2 shrink-0 rounded-full ${DOT[st.tone]}`}>
                      <span className="sr-only">{st.label}</span>
                    </span>
                  )}
                  <div className="truncate font-semibold">{cellContent(first, row)}</div>
                </div>
              )}
              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                {rest.map((c) => (
                  <div key={c.id} className="contents">
                    <dt className="text-mute">{c.header}</dt>
                    <dd className="m-0 truncate text-right">{cellContent(c, row)}</dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
      {table.processed.length === 0 && (
        <p className="p-6 text-center text-sm text-mute">{emptyText}</p>
      )}
    </section>
  );
}
