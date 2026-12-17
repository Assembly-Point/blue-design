/**
 * grid-selection.ts: the selection and keyboard rules of a card grid, with no DOM.
 *
 * Context: CardGrid (selectable mode) shows photos or items as cards. The rules for click, shift
 * range, ctrl toggle and arrow focus are the same for any grid, so they live here as pure
 * functions over the ordered list of row ids. CardGrid only maps DOM events onto them.
 * Gotcha: ids are the rows' rowId values in display order (after sort and search), so a range
 * follows what the user sees, not the source order.
 */

export interface GridSelection {
  /** Selected row ids, in display order. */
  readonly selected: readonly string[];
  /** The row a range starts from (set by a plain click or a ctrl click). */
  readonly anchor: string | null;
  /** The row that has keyboard focus. */
  readonly focus: string | null;
}

export const EMPTY_SELECTION: GridSelection = { selected: [], anchor: null, focus: null };

export type GridKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

/** The ids from `from` to `to` (both included) in display order; [] when either is not in the list. */
export function rangeIds(ordered: readonly string[], from: string, to: string): string[] {
  const a = ordered.indexOf(from);
  const b = ordered.indexOf(to);
  if (a < 0 || b < 0) return [];
  const [lo, hi] = a <= b ? [a, b] : [b, a];
  return ordered.slice(lo, hi + 1);
}

/** Pointer selection: a plain click picks one row, ctrl or meta toggles it, shift selects the range from the anchor. */
export function pointerSelect(
  sel: GridSelection,
  ordered: readonly string[],
  id: string,
  mod: { shift?: boolean; toggle?: boolean },
): GridSelection {
  if (!ordered.includes(id)) return sel;
  if (mod.shift && sel.anchor !== null && ordered.includes(sel.anchor)) {
    return { selected: rangeIds(ordered, sel.anchor, id), anchor: sel.anchor, focus: id };
  }
  if (mod.toggle) {
    const on = sel.selected.includes(id);
    const selected = on ? sel.selected.filter((x) => x !== id) : [...sel.selected, id];
    return { selected: orderBy(ordered, selected), anchor: id, focus: id };
  }
  return { selected: [id], anchor: id, focus: id };
}

/** Where arrow, Home and End move focus in a grid `columns` cells wide. Clamped to the ends. */
export function nextFocus(
  ordered: readonly string[],
  focus: string | null,
  key: GridKey,
  columns: number,
): string | null {
  if (ordered.length === 0) return null;
  const cols = Math.max(1, Math.floor(columns));
  const idx = focus === null ? -1 : ordered.indexOf(focus);
  if (idx < 0) return ordered[0] ?? null;
  const step: Record<GridKey, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -cols,
    ArrowDown: cols,
    Home: -Infinity,
    End: Infinity,
  };
  const target = Math.min(ordered.length - 1, Math.max(0, idx + step[key]));
  return ordered[target] ?? null;
}

/** Keyboard selection: shift + arrow extends the range from the anchor; a plain arrow only moves focus. */
export function keyboardMove(
  sel: GridSelection,
  ordered: readonly string[],
  key: GridKey,
  columns: number,
  extend: boolean,
): GridSelection {
  const next = nextFocus(ordered, sel.focus, key, columns);
  if (next === null) return sel;
  if (extend) {
    const anchor = sel.anchor ?? sel.focus ?? next;
    return { selected: rangeIds(ordered, anchor, next), anchor, focus: next };
  }
  return { ...sel, focus: next };
}

/** Space or ctrl+Enter on the focused row: toggle it, keeping the others. */
export function toggleFocused(sel: GridSelection, ordered: readonly string[]): GridSelection {
  if (sel.focus === null) return sel;
  return pointerSelect(sel, ordered, sel.focus, { toggle: true });
}

/** Ctrl+A: every row in the list is selected. */
export function selectEverything(ordered: readonly string[]): GridSelection {
  return {
    selected: [...ordered],
    anchor: ordered[0] ?? null,
    focus: ordered[0] ?? null,
  };
}

/** Keeps only the ids that are still in the list, so a filter never leaves ghost selections. */
export function pruneSelection(sel: GridSelection, ordered: readonly string[]): GridSelection {
  const selected = sel.selected.filter((id) => ordered.includes(id));
  return {
    selected,
    anchor: sel.anchor !== null && ordered.includes(sel.anchor) ? sel.anchor : null,
    focus: sel.focus !== null && ordered.includes(sel.focus) ? sel.focus : null,
  };
}

function orderBy(ordered: readonly string[], ids: readonly string[]): string[] {
  return ordered.filter((id) => ids.includes(id));
}
