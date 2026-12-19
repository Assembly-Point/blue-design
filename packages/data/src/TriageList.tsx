/**
 * TriageList.tsx: a grouped list of items that need attention, with bulk actions.
 *
 * Context: an operations dashboard shows the failed jobs, stuck tasks or late reports that need a
 * decision. Rows that share a cause sit under one heading with a count and one action for the
 * group, and the user can pick rows and act on them together.
 * What it implements: groupRows puts the rows under their group key, in order of first appearance.
 * Selection reuses the grid rules in grid-selection.ts: click picks one row, ctrl or meta toggles
 * it, shift selects the range in display order, arrow keys move focus (shift extends), Space
 * toggles, Ctrl+A selects all and Escape clears. The action bar shows while rows are selected.
 * Gotcha: ranges and select-all follow the display order, and group headers are never selectable.
 */
import { CheckSquare, Square, X } from 'lucide-react';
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

export interface TriageAction<T> {
  id: string;
  label: string;
  icon: ReactNode;
  onRun: (rows: T[]) => void;
}

export interface TriageListProps<T> {
  id: string;
  rows: readonly T[];
  rowId: (row: T) => string;
  /** The group a row belongs to. Rows with the same key share a heading. */
  groupOf: (row: T) => string;
  groupLabel: (key: string) => string;
  title: (row: T) => ReactNode;
  meta?: (row: T) => ReactNode;
  /** Shown in the action bar, applied to the selected rows. */
  bulkActions?: TriageAction<T>[];
  /** Shown on each group heading, applied to that group's rows. */
  groupAction?: TriageAction<T>;
  emptyText?: string;
}

export interface TriageGroup<T> {
  key: string;
  items: T[];
}

/** Rows grouped by key, groups in order of first appearance, rows in source order inside a group. */
export function groupRows<T>(rows: readonly T[], groupOf: (row: T) => string): TriageGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const key = groupOf(row);
    const items = groups.get(key);
    if (items) items.push(row);
    else groups.set(key, [row]);
  }
  return [...groups].map(([key, items]) => ({ key, items }));
}

const GRID_KEYS: readonly string[] = ['ArrowUp', 'ArrowDown', 'Home', 'End'];
// Kept in a spread, as CardGrid does, so the ARIA roles stay on the listbox and its options.
const LISTBOX = { role: 'listbox', 'aria-multiselectable': true } as const;
const BUTTON =
  'inline-flex items-center gap-1.5 rounded-blue-design-sm border border-line bg-bg px-2.5 py-1.5 text-sm text-fg hover:bg-fg/5 focus-visible:outline-2 focus-visible:outline-acc active:bg-fg/10';

export function TriageList<T>(props: TriageListProps<T>) {
  const t = useDataT();
  const { rows, rowId, groupOf, groupLabel, title, meta, bulkActions = [], groupAction } = props;
  const [raw, setRaw] = useState<GridSelection>(EMPTY_SELECTION);
  const rowRefs = useRef(new Map<string, HTMLElement>());

  const groups = groupRows(rows, groupOf);
  const ordered = groups.flatMap((g) => g.items.map(rowId));
  const byId = new Map(rows.map((r) => [rowId(r), r]));
  const sel = pruneSelection(raw, ordered);
  const picked = sel.selected.flatMap((id) => {
    const row = byId.get(id);
    return row === undefined ? [] : [row];
  });
  const allOn = ordered.length > 0 && picked.length === ordered.length;

  const focusRow = (id: string | null) => {
    if (id !== null) rowRefs.current.get(id)?.focus();
  };
  const update = (next: GridSelection) => setRaw(next);
  // Spread onto each row, as CardGrid does, so the option role and its click rule stay together.
  const optionProps = (id: string, on: boolean) => ({
    role: 'option' as const,
    'aria-selected': on,
    onClick: (e: MouseEvent) =>
      update(
        pointerSelect(sel, ordered, id, { shift: e.shiftKey, toggle: e.ctrlKey || e.metaKey }),
      ),
  });

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      update(selectEverything(ordered));
    } else if (e.key === 'Escape') {
      update(EMPTY_SELECTION);
    } else if (GRID_KEYS.includes(e.key)) {
      e.preventDefault();
      const next = keyboardMove(sel, ordered, e.key as GridKey, 1, e.shiftKey);
      update(next);
      focusRow(next.focus);
    } else if (e.key === ' ' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      update(toggleFocused(sel, ordered));
    }
  };

  if (rows.length === 0) {
    return (
      <p className="p-6 text-center text-sm text-mute">
        {props.emptyText ?? t('Data.Triage.Empty')}
      </p>
    );
  }

  return (
    <section aria-label={props.id} className="text-fg">
      <div className="flex flex-wrap items-center gap-2 pb-2">
        <button
          type="button"
          className={BUTTON}
          aria-pressed={allOn}
          onClick={() => update(allOn ? EMPTY_SELECTION : selectEverything(ordered))}
        >
          {allOn ? (
            <CheckSquare className="size-4" aria-hidden />
          ) : (
            <Square className="size-4" aria-hidden />
          )}
          {t('Data.Triage.SelectAll.Label')}
        </button>
        {picked.length > 0 && (
          <div
            role="toolbar"
            aria-label={t('Data.Triage.Selected.Count', { count: picked.length })}
            className="flex flex-wrap items-center gap-2"
          >
            <span aria-live="polite" className="text-sm text-mute">
              {t('Data.Triage.Selected.Count', { count: picked.length })}
            </span>
            {bulkActions.map((a) => (
              <button key={a.id} type="button" className={BUTTON} onClick={() => a.onRun(picked)}>
                {a.icon}
                {a.label}
              </button>
            ))}
            <button type="button" className={BUTTON} onClick={() => update(EMPTY_SELECTION)}>
              <X className="size-4" aria-hidden />
              {t('Data.Triage.Clear.Action')}
            </button>
          </div>
        )}
      </div>
      <ul
        {...LISTBOX}
        aria-label={t('Data.Triage.Label')}
        onKeyDown={onKeyDown}
        className="m-0 list-none overflow-hidden rounded-blue-design border border-line bg-bg p-0"
      >
        {groups.map((group) => (
          // Each group is one listbox child, so its header and its options stay together for assistive tech.
          <li
            key={group.key}
            role="group"
            aria-label={groupLabel(group.key)}
            className="m-0 list-none p-0"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line bg-panel px-3 py-2 text-sm font-medium">
              <span aria-hidden="true">{groupLabel(group.key)}</span>
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-line px-2 py-0.5 text-xs font-normal text-fg">
                  {t('Data.Triage.Group.Count', { count: group.items.length })}
                </span>
                {groupAction && (
                  <button
                    type="button"
                    className={BUTTON}
                    onClick={() => groupAction.onRun(group.items)}
                  >
                    {groupAction.icon}
                    {groupAction.label}
                  </button>
                )}
              </span>
            </div>
            <ul role="none" className="m-0 list-none p-0">
              {group.items.map((row) => {
                const id = rowId(row);
                const on = sel.selected.includes(id);
                const isFocus = sel.focus === id || (sel.focus === null && ordered[0] === id);
                return (
                  <li
                    key={id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(id, el);
                      else rowRefs.current.delete(id);
                    }}
                    {...optionProps(id, on)}
                    tabIndex={isFocus ? 0 : -1}
                    className="flex cursor-pointer items-center gap-3 border-b border-line/60 px-3 py-2 text-sm hover:bg-fg/5 aria-selected:bg-acc/10 focus-visible:outline-2 focus-visible:outline-acc active:bg-fg/10"
                  >
                    {on ? (
                      <CheckSquare className="size-4 shrink-0 text-acc" aria-hidden />
                    ) : (
                      <Square className="size-4 shrink-0 text-mute" aria-hidden />
                    )}
                    <div className="min-w-0 flex-1 truncate">{title(row)}</div>
                    {meta && <div className="shrink-0 text-xs text-mute">{meta(row)}</div>}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
