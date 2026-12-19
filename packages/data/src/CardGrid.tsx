/**
 * CardGrid.tsx: the same data as a DataTable, shown as cards for phones and narrow panels.
 *
 * Context: @blue-design/data gives every list one data model (columns, rows, sort, search, filters) and
 * several views of it. A table is too wide for a phone, so CardGrid offers the card variant of
 * the same props: one column of cards on a phone, more as the width grows.
 * What it implements: CardGrid runs useDataTable, the shared state hook, and renders each row as
 * a card with its first visible column as the title. Its sort control mirrors the table headers,
 * so the two views stay in step. With `selectable`, cards become options of a listbox: click,
 * shift and ctrl selection, arrow keys to move, Enter to open, Ctrl+A to select all, Escape to clear.
 * Each card has a checkbox (select) and, with `onOpen`, an Open button; on a touch screen a tap on
 * the card opens it, so selection there goes through the checkbox. The rules
 * are in grid-selection.ts. The result bar shows the count, an app toolbar slot (sort, group-by),
 * a density toggle, and "group similar" when the app passes `groupSimilar` and `similarKey`.
 * Gotcha: because the state comes from the same hook, the search box and sort are shared with
 * the table, and the URL and saved preferences keep working unchanged.
 */

import { SearchBox } from '@blue-design/commands';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutGrid,
  Maximize2,
  Rows3,
  Search,
  Square,
  SquareCheck,
  X,
} from 'lucide-react';
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useDataT } from './catalog';
import { FacetBar } from './FacetBar';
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
import { cellContent, IconButton } from './table-parts';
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
  /** Text of the result bar. Default: the number of visible cards, in the app's language. */
  resultLabel?: string;
  /** Extra controls in the result bar, e.g. a group-by select. The app owns their state. */
  toolbar?: ReactNode;
  /** The "group similar" toggle. The app owns `active`; the button only shows when this is given. */
  groupSimilar?: { active: boolean; onToggle: () => void };
  /** Cards with the same key are similar: with grouping on they sit under one collapsible header. */
  similarKey?: (row: T) => string | undefined;
}

export interface CardStatus {
  tone: 'acc' | 'ok' | 'warn' | 'bad';
  label: string;
}

type Density = 'comfortable' | 'compact';

const DOT = { acc: 'bg-acc', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' } as const;

const GRID_KEYS: readonly string[] = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
];

const GRID_CLASS: Record<Density, string> = {
  comfortable: 'grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3',
  compact: 'grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 lg:grid-cols-4',
};

/** How many cards share the first card's row, read from the layout (1 on a phone, more as it widens). */
function columnCount(list: HTMLElement | null): number {
  const cards = list ? Array.from(list.querySelectorAll<HTMLElement>('[data-card-id]')) : [];
  if (cards.length === 0) return 1;
  const top = (cards[0] as HTMLElement).offsetTop;
  return Math.max(1, cards.filter((el) => el.offsetTop === top).length);
}

/** Splits rows into runs that share a similarity key, in first-seen order. Rows without a key stay ungrouped (key null). */
function groupRows<T>(rows: T[], keyOf: (row: T) => string | undefined) {
  const groups = new Map<string | null, T[]>();
  for (const row of rows) {
    const key = keyOf(row) ?? null;
    groups.set(key, [...(groups.get(key) ?? []), row]);
  }
  return Array.from(groups, ([key, items]) => ({ key, lead: items[0] as T, rows: items }));
}

/** Card grid variant, mobile first: one column on a phone, more as the width allows. The sort control mirrors the table headers. */
export function CardGrid<T>(props: CardGridProps<T>) {
  const t = useDataT();
  const table = useDataTable(props);
  const {
    rowId,
    selectable = false,
    onOpen,
    onSelectionChange,
    media,
    badge,
    status,
    resultLabel,
    toolbar,
    groupSimilar,
    similarKey,
  } = props;
  const emptyText = props.emptyText ?? t('Data.Cards.Empty');
  const [first, ...rest] = table.visible;
  const sortable = table.ordered.filter((c) => c.sortable !== false);
  const Dir = !table.sort ? ArrowUpDown : table.sort.dir === 'asc' ? ArrowUp : ArrowDown;
  const ordered = table.processed.map(rowId);
  const [raw, setRaw] = useState<GridSelection>(EMPTY_SELECTION);
  const [density, setDensity] = useState<Density>('comfortable');
  const [collapsed, setCollapsed] = useState<ReadonlySet<string | null>>(new Set());
  // On a phone the search is an icon until opened or until a query is set.
  const [searchOpen, setSearchOpen] = useState(false);
  const searchShown = searchOpen || table.query !== '';
  const searchInput = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);
  const listRef = useRef<HTMLElement | null>(null);
  const setListRef = (el: HTMLElement | null) => {
    listRef.current = el;
  };
  const sel = pruneSelection(raw, ordered);
  const grouping = Boolean(groupSimilar?.active && similarKey);

  const update = (next: GridSelection) => {
    setRaw(next);
    onSelectionChange?.([...pruneSelection(next, ordered).selected]);
  };
  const focusCard = (id: string | null) => {
    if (id === null) return;
    const card = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[data-card-id]') ?? [],
    ).find((el) => el.dataset.cardId === id);
    card?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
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
    } else if (key === 'Escape' && sel.selected.length > 0) {
      e.preventDefault();
      update(EMPTY_SELECTION);
    } else if (key === 'Enter' && sel.focus !== null && onOpen) {
      const row = table.processed.find((r) => rowId(r) === sel.focus);
      if (row) onOpen(row);
    }
  };
  const toggleCollapsed = (key: string | null) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const renderCard = (row: T) => {
    const id = rowId(row);
    const selected = sel.selected.includes(id);
    const isFocus = sel.focus === id || (sel.focus === null && ordered[0] === id);
    const st = status?.(row);
    // Touch screens: a tap on the card opens it; selecting goes through the checkbox (or long press is not needed).
    const coarse = () =>
      typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
    return (
      <li
        key={id}
        data-card-id={id}
        {...(selectable
          ? {
              role: 'option',
              'aria-selected': selected,
              tabIndex: isFocus ? 0 : -1,
              onClick: (e: MouseEvent) => {
                if (onOpen && coarse()) {
                  onOpen(row);
                  return;
                }
                update(
                  pointerSelect(sel, ordered, id, {
                    shift: e.shiftKey,
                    toggle: e.ctrlKey || e.metaKey,
                  }),
                );
              },
              onDoubleClick: onOpen ? () => onOpen(row) : undefined,
            }
          : {})}
        className={`relative overflow-hidden rounded-blue-design border border-line bg-panel p-3 transition-colors hover:border-acc aria-selected:border-acc aria-selected:ring-1 aria-selected:ring-acc focus-visible:outline-2 focus-visible:outline-acc ${selectable && !media ? 'pt-14' : ''} active:bg-acc/5`}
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
        {selectable && (
          // The card is the keyboard control (arrows, Space, Enter), so this pointer box is a plain
          // span: a button here would nest interactive controls inside the option.
          <span
            aria-hidden="true"
            data-select-box
            onClick={(e) => {
              e.stopPropagation();
              update(pointerSelect(sel, ordered, id, { toggle: true }));
            }}
            className="absolute top-1 left-1 z-10 flex size-11 cursor-pointer items-center justify-center rounded-blue-design-sm bg-bg/80 text-fg"
          >
            {selected ? <SquareCheck className="size-5" /> : <Square className="size-5" />}
          </span>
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
        {selectable && onOpen && (
          <div className="mt-2 flex justify-end">
            {/* Enter opens the focused card, so this pointer shortcut is hidden from assistive tech. */}
            <span
              aria-hidden="true"
              data-open-box
              onClick={(e) => {
                e.stopPropagation();
                onOpen(row);
              }}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-blue-design-sm text-fg hover:bg-ap-hover active:bg-ap-press max-sm:size-11"
            >
              <Maximize2 className="size-4" />
            </span>
          </div>
        )}
      </li>
    );
  };

  const groups = grouping ? groupRows(table.processed, (r) => similarKey?.(r)) : null;
  const listName = selectable ? { 'aria-label': t('Data.Cards.List.Label') } : {};
  const selectionRole = selectable
    ? { role: 'listbox', 'aria-multiselectable': true, 'aria-label': t('Data.Cards.List.Label') }
    : {};
  const selectedCount = sel.selected.length;

  return (
    <section aria-label={`${props.id} cards`} className="text-fg">
      {/* Phone: one row, scrolled sideways as a last resort. From sm: two rows as before. */}
      <div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-3 sm:block sm:gap-2 sm:overflow-visible sm:pb-0">
        <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:pb-3">
          <IconButton
            icon={<Search className="size-4" />}
            label={t('Data.Table.Search.Label')}
            onClick={() => setSearchOpen(true)}
            className={searchShown ? 'hidden' : 'sm:hidden'}
          />
          <div
            role="search"
            className={`min-w-[12rem] flex-1 sm:min-w-0 ${searchShown ? 'flex' : 'hidden'} sm:flex`}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget) && table.query === '') {
                setSearchOpen(false);
              }
            }}
          >
            <SearchBox
              value={table.query}
              onChange={table.setQuery}
              inputRef={searchInput}
              placeholder={t('Data.Table.Search.Placeholder')}
              label={t('Data.Table.Search.Label')}
            />
          </div>
          <label className="relative flex shrink-0 items-center gap-1 text-xs text-mute max-sm:size-11 max-sm:justify-center max-sm:rounded-blue-design-sm max-sm:border max-sm:border-line max-sm:text-fg max-sm:hover:border-acc">
            <span className="hidden sm:inline">{t('Data.Cards.Sort.Label')}</span>
            <ArrowUpDown className="pointer-events-none size-4 sm:hidden" aria-hidden />
            <select
              aria-label={t('Data.Cards.Sort.Label')}
              value={table.sort?.col ?? ''}
              onChange={(e) => e.target.value && table.toggleSort(e.target.value)}
              className="max-sm:absolute max-sm:inset-0 max-sm:h-full max-sm:w-full max-sm:cursor-pointer max-sm:opacity-0 rounded-blue-design-sm border border-line bg-bg px-2 py-1.5 text-sm text-fg sm:static"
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
            // On a phone the count is the bare number; the full sentence stays for screen readers.
            <span className="ml-auto text-xs whitespace-nowrap text-mute" aria-live="polite">
              <span className="max-sm:sr-only">
                {t('Data.Cards.Selected.Count', { count: selectedCount })}
              </span>
              <span className="sm:hidden" aria-hidden>
                {selectedCount}
              </span>
            </span>
          )}
          {selectable && selectedCount > 0 && (
            <IconButton
              icon={<X className="size-4" />}
              label={t('Data.Cards.Selected.Clear')}
              onClick={() => update(EMPTY_SELECTION)}
              className="max-sm:size-11"
            />
          )}
        </div>
        <div className="contents sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:pb-3">
          <p
            className="m-0 shrink-0 text-sm font-medium whitespace-nowrap text-fg"
            aria-live="polite"
          >
            {resultLabel ?? t('Data.Cards.Results.Label', { count: table.processed.length })}
          </p>
          {toolbar}
          <div className="ml-auto flex shrink-0 items-center gap-0 sm:gap-2">
            {groupSimilar && (
              <IconButton
                icon={<Layers className="size-4" />}
                label={t('Data.Cards.Group.Label')}
                pressed={groupSimilar.active}
                onClick={groupSimilar.onToggle}
              />
            )}
            <IconButton
              icon={
                density === 'compact' ? (
                  <LayoutGrid className="size-4" />
                ) : (
                  <Rows3 className="size-4" />
                )
              }
              label={
                density === 'compact'
                  ? t('Data.Cards.Density.Comfortable.Label')
                  : t('Data.Cards.Density.Compact.Label')
              }
              pressed={density === 'compact'}
              onClick={() => setDensity((d) => (d === 'compact' ? 'comfortable' : 'compact'))}
            />
          </div>
        </div>
      </div>
      <FacetBar table={table} />
      {groups ? (
        // biome-ignore lint/a11y/noStaticElementInteractions: roving keyboard list spans the grouped sections
        <div
          ref={setListRef}
          role={selectable ? 'listbox' : 'group'}
          {...listName}
          onKeyDown={selectable ? onKeyDown : undefined}
          className="flex flex-col gap-4"
        >
          {groups.map((group) => {
            const cards = group.rows.map(renderCard);
            if (group.key === null) {
              return (
                <ul key="ungrouped" className={GRID_CLASS[density]}>
                  {cards}
                </ul>
              );
            }
            const isCollapsed = collapsed.has(group.key);
            const Chevron = isCollapsed ? ChevronRight : ChevronDown;
            const headTitle = first ? cellContent(first, group.lead) : group.key;
            return (
              <div key={group.key} className="flex flex-col gap-2">
                <button
                  type="button"
                  aria-expanded={!isCollapsed}
                  title={
                    isCollapsed
                      ? t('Data.Cards.Group.Expand.Label')
                      : t('Data.Cards.Group.Collapse.Label')
                  }
                  onClick={() => toggleCollapsed(group.key)}
                  className="flex w-full items-center gap-2 rounded-blue-design-sm px-1 py-1 text-left text-sm font-medium text-fg hover:text-acc focus-visible:outline-2 focus-visible:outline-acc hover:bg-ap-hover active:bg-ap-press"
                >
                  <Chevron className="size-4 shrink-0" aria-hidden />
                  <span className="min-w-0 truncate">{headTitle}</span>
                  <span className="ml-auto rounded-blue-design-sm bg-bg px-1.5 py-0.5 text-xs whitespace-nowrap text-mute">
                    {t('Data.Cards.Group.Count', { count: group.rows.length })}
                  </span>
                </button>
                {!isCollapsed && (
                  <ul role={selectable ? 'group' : undefined} className={GRID_CLASS[density]}>
                    {cards}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <ul
          ref={setListRef}
          {...selectionRole}
          onKeyDown={onKeyDown}
          className={GRID_CLASS[density]}
        >
          {table.processed.map(renderCard)}
        </ul>
      )}
      {table.processed.length === 0 && (
        <p className="p-6 text-center text-sm text-mute">{emptyText}</p>
      )}
    </section>
  );
}
