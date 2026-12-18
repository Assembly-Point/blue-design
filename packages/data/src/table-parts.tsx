/**
 * table-parts.tsx: the small building blocks shared by every data table and view.
 *
 * Context: DataTable, CardGrid and SheetTable are assembled from the same pieces, so the buttons,
 * headers and cells look and behave the same in every table of a Blue Design app.
 * What it implements: SortHeader (a sortable column header with aria-sort and keyboard focus),
 * IconButton (an icon-only button), SearchBox, a ColumnMenu to show, hide and reorder columns,
 * GroupToggle (open or close a group), EditableCell (click to edit a value in place), and cellContent
 * (how a value is shown, including links).
 * Gotcha: DataTable, CardGrid and SheetTable all import these parts, so a change here changes
 * every table at once.
 */
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Columns3,
  Eye,
  EyeOff,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useRef,
  useState,
} from 'react';
import { dataMsg, useDataT } from './catalog';
import type { Column, SortState } from './table-model';
import type { DataTableState } from './use-data-table';

const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ');

/** Sortable header: neutral arrows when idle, up or down when active, aria-sort, keyboard focusable. */
export function SortHeader<T>({
  col,
  sort,
  onSort,
  width,
  onResize,
  draggable,
  onDropOn,
  pinned,
}: {
  col: Column<T>;
  sort: SortState | null;
  onSort: (id: string) => void;
  width: number;
  onResize?: (w: number) => void;
  draggable?: boolean;
  onDropOn?: (fromId: string) => void;
  /** The first column stays visible while the table scrolls sideways on phones. */
  pinned?: boolean;
}) {
  const active = sort?.col === col.id;
  const sortable = col.sortable !== false;
  const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
  const startResize = (e: React.PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX;
    const w0 = width;
    const move = (ev: PointerEvent) => onResize?.(w0 + ev.clientX - x0);
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return (
    <th
      scope="col"
      aria-sort={
        active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : sortable ? 'none' : undefined
      }
      draggable={draggable}
      onDragStart={(e) => e.dataTransfer.setData('text/apds-col', col.id)}
      onDragOver={(e) => draggable && e.preventDefault()}
      onDrop={(e) => {
        const from = e.dataTransfer.getData('text/apds-col');
        if (from && from !== col.id) onDropOn?.(from);
      }}
      style={{
        width,
        minWidth: width,
        position: pinned ? 'sticky' : 'relative',
        left: pinned ? 0 : undefined,
        zIndex: pinned ? 20 : undefined,
      }}
      className="border-b border-line bg-panel px-3 py-2 text-left text-xs font-semibold select-none"
    >
      {sortable ? (
        <button
          type="button"
          onClick={() => onSort(col.id)}
          className={cx(
            'inline-flex w-full cursor-pointer items-center justify-between gap-1 rounded-blue-design-sm text-left',
            'hover:text-acc focus-visible:outline-2 focus-visible:outline-acc',
            active ? 'text-acc' : 'text-fg',
          )}
        >
          <span className="truncate">{col.header}</span>
          <Icon className={cx('size-3.5 shrink-0', !active && 'opacity-50')} aria-hidden />
        </button>
      ) : (
        <span>{col.header}</span>
      )}
      {onResize && (
        <button
          type="button"
          aria-label={`Resize ${col.header}`}
          onPointerDown={startResize}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') onResize(width - 16);
            if (e.key === 'ArrowRight') onResize(width + 16);
          }}
          className="absolute top-0 right-0 h-full w-1.5 cursor-col-resize border-0 bg-transparent p-0 hover:bg-acc/40 focus-visible:bg-acc/60"
        />
      )}
    </th>
  );
}

export function IconButton({
  icon,
  label,
  onClick,
  pressed,
  disabled,
  className,
}: {
  icon: ReactNode;
  label: string;
  onClick: (e: ReactMouseEvent<HTMLButtonElement>) => void;
  pressed?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'inline-flex size-8 cursor-pointer items-center justify-center rounded-blue-design-sm border border-line',
        'text-fg transition-colors hover:border-acc hover:text-acc focus-visible:outline-2 focus-visible:outline-acc',
        'disabled:cursor-not-allowed disabled:opacity-40',
        pressed && 'border-acc text-acc',
        className,
      )}
    >
      {icon}
    </button>
  );
}

export function SearchBox({
  value,
  onChange,
  inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const t = useDataT();
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 rounded-blue-design-sm border border-line bg-bg px-2.5 focus-within:border-acc">
      <Search className="size-4 shrink-0 text-mute" aria-hidden />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('Data.Table.Search.Placeholder')}
        aria-label={t('Data.Table.Search.Label')}
        className="w-full bg-transparent py-1.5 text-sm text-fg outline-none"
      />
    </label>
  );
}

/** Show, hide and reorder columns from the keyboard; drag on the headers does the same by mouse. */
export function ColumnMenu<T>({ table }: { table: DataTableState<T> }) {
  const t = useDataT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <IconButton
        icon={<Columns3 className="size-4" />}
        label={t('Data.Table.Columns.Action')}
        pressed={open}
        onClick={() => setOpen(!open)}
      />
      {open && (
        <fieldset
          aria-label={t('Data.Table.Columns.Label')}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          className="absolute right-0 z-20 m-0 mt-1 w-56 rounded-blue-design border border-line bg-panel p-2 shadow-lg"
        >
          {table.ordered.map((c, i) => {
            const hidden = table.prefs.hidden.includes(c.id);
            return (
              <div key={c.id} className="flex items-center gap-1 py-0.5">
                <IconButton
                  icon={hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  label={t(hidden ? 'Data.Table.Show.Label' : 'Data.Table.Hide.Label', {
                    name: c.header,
                  })}
                  onClick={() => table.toggleHidden(c.id)}
                />
                <span className={cx('flex-1 truncate text-sm', hidden && 'text-mute line-through')}>
                  {c.header}
                </span>
                <IconButton
                  icon={<ArrowUp className="size-4" />}
                  label={`Move ${c.header} left`}
                  disabled={i === 0}
                  onClick={() => table.reorder(c.id, i - 1)}
                />
                <IconButton
                  icon={<ArrowDown className="size-4" />}
                  label={`Move ${c.header} right`}
                  disabled={i === table.ordered.length - 1}
                  onClick={() => table.reorder(c.id, i + 1)}
                />
              </div>
            );
          })}
          <button
            type="button"
            onClick={table.resetPrefs}
            className="mt-1 inline-flex w-full cursor-pointer items-center gap-2 rounded-blue-design-sm px-2 py-1.5 text-sm text-mute hover:text-acc"
          >
            <RotateCcw className="size-4" aria-hidden /> Reset layout
          </button>
        </fieldset>
      )}
    </div>
  );
}

export function GroupToggle({
  label,
  count,
  collapsed,
  onToggle,
}: {
  label: string;
  count: number;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const Icon = collapsed ? ChevronRight : ChevronDown;
  return (
    <button
      type="button"
      aria-expanded={!collapsed}
      onClick={onToggle}
      className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold hover:text-acc focus-visible:outline-2 focus-visible:outline-acc"
    >
      <Icon className="size-4" aria-hidden />
      {label}
      <span className="rounded-full bg-fg/10 px-2 text-xs text-mute">{count}</span>
    </button>
  );
}

/** Text that turns into an input on double click or Enter; Enter saves, Escape cancels. */
export function EditableCell({
  value,
  display,
  editable,
  onCommit,
}: {
  value: string;
  display: ReactNode;
  editable: boolean;
  onCommit: (v: string) => void;
}) {
  const t = useDataT();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  if (!editable) return <>{display}</>;
  if (editing) {
    const done = (save: boolean) => {
      setEditing(false);
      if (save && draft !== value) onCommit(draft);
    };
    return (
      <input
        // biome-ignore lint/a11y/noAutofocus: focus moves into the editor the user just opened
        autoFocus
        value={draft}
        aria-label={t('Data.Table.Cell.Edit.Label')}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => done(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') done(true);
          if (e.key === 'Escape') done(false);
        }}
        className="w-full rounded-blue-design-sm border border-acc bg-bg px-1.5 py-0.5 text-sm text-fg outline-none"
      />
    );
  }
  return (
    <button
      type="button"
      title={t('Data.Table.Cell.Edit.Tooltip')}
      onDoubleClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      onClick={(e) => {
        // detail is 0 for keyboard activation (Enter, Space)
        if (e.detail === 0) {
          setDraft(value);
          setEditing(true);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'F2') {
          setDraft(value);
          setEditing(true);
        }
      }}
      className="block min-h-5 w-full cursor-text rounded-blue-design-sm border-0 bg-transparent p-0 text-left text-inherit focus-visible:outline-2 focus-visible:outline-acc"
    >
      {display}
    </button>
  );
}

export function cellContent<T>(col: Column<T>, row: T): ReactNode {
  if (col.render) return col.render(row);
  const v = col.accessor(row);
  const text =
    v == null
      ? ''
      : typeof v === 'boolean'
        ? v
          ? dataMsg('Data.Table.Boolean.Yes')
          : dataMsg('Data.Table.Boolean.No')
        : String(v);
  const href = col.href?.(row);
  return href ? (
    <a href={href} className="text-acc underline-offset-2 hover:underline">
      {text}
    </a>
  ) : (
    text
  );
}
