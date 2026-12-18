/**
 * board-model.ts: the small shared model behind the kanban board and the calendar.
 *
 * Context: @blue-design/data shows records as cards on a board or as items on a calendar. Those two views
 * do not need the whole record, only a thin copy of it: an id, a title, a column, a date and a tone.
 * Apps project their own records into BoardItem and back out, so the views stay generic.
 * What it implements: BoardItem, cardsByColumn (groups items by column, keeping the array order),
 * moveCard (returns a new list with one card moved to a column, before another card or at the end),
 * and the date helpers the calendar needs (ISO formatting and parsing, adding days, week starts,
 * the month grid, and items grouped by day).
 * Gotcha: dates are ISO strings (YYYY-MM-DD), parsed as local dates, so no timezone shift moves an item.
 */
export interface BoardItem {
  id: string;
  title: string;
  /** Kanban column id. */
  column?: string;
  /** ISO date, YYYY-MM-DD. */
  date?: string;
  tone?: 'acc' | 'ok' | 'warn' | 'bad';
  /** Longer text, edited in the card detail panel. */
  notes?: string;
  /** Short tags, edited in the card detail panel. */
  labels?: string[];
}

export function cardsByColumn(
  items: readonly BoardItem[],
  columns: readonly string[],
): Record<string, BoardItem[]> {
  const out: Record<string, BoardItem[]> = Object.fromEntries(columns.map((c) => [c, []]));
  for (const it of items) out[it.column ?? columns[0] ?? '']?.push(it);
  return out;
}

/** Move a card to a column, placed before `beforeId` or at the end. Order is the array order. */
export function moveCard(
  items: readonly BoardItem[],
  id: string,
  column: string,
  beforeId?: string,
): BoardItem[] {
  const card = items.find((i) => i.id === id);
  if (!card || id === beforeId) return [...items];
  const rest = items.filter((i) => i.id !== id);
  const moved = { ...card, column };
  const at = beforeId ? rest.findIndex((i) => i.id === beforeId) : -1;
  if (at >= 0) {
    rest.splice(at, 0, moved);
    return rest;
  }
  let last = -1;
  rest.forEach((i, idx) => {
    if (i.column === column) last = idx;
  });
  rest.splice(last >= 0 ? last + 1 : rest.length, 0, moved);
  return rest;
}

export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function parseIso(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

/** Start of the week containing `d`; weekStart 0 = Sunday, 1 = Monday. */
export function startOfWeek(d: Date, weekStart = 1): Date {
  const diff = (d.getDay() - weekStart + 7) % 7;
  return addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -diff);
}

export function weekDays(d: Date, weekStart = 1): Date[] {
  const s = startOfWeek(d, weekStart);
  return Array.from({ length: 7 }, (_, i) => addDays(s, i));
}

/** Weeks covering the month, each 7 days, only as many weeks as needed. */
export function monthGrid(year: number, month: number, weekStart = 1): Date[][] {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const start = startOfWeek(first, weekStart);
  const weeks: Date[][] = [];
  for (let d = start; d <= last || weeks.length === 0 || weeks[weeks.length - 1]?.length !== 7; ) {
    const week = Array.from({ length: 7 }, (_, i) => addDays(d, i));
    weeks.push(week);
    d = addDays(d, 7);
    if (d > last) break;
  }
  return weeks;
}

/** Add months, keeping the day of month and clamping it to the last day of the target month. */
export function addMonths(d: Date, n: number): Date {
  const first = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return new Date(first.getFullYear(), first.getMonth(), Math.min(d.getDate(), lastDay));
}

const ARROW_DAYS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

/**
 * Date that focus moves to for a calendar key, or null when the key is not a calendar key.
 * Arrows move one day (left/right) or one week (up/down). PageUp/PageDown move one month in month
 * mode and one week in week mode. Home goes to today.
 */
export function keyboardTargetDate(
  current: Date,
  key: string,
  mode: 'month' | 'week',
  today: Date,
): Date | null {
  const days = ARROW_DAYS[key];
  if (days !== undefined) return addDays(current, days);
  if (key === 'PageUp') return mode === 'month' ? addMonths(current, -1) : addDays(current, -7);
  if (key === 'PageDown') return mode === 'month' ? addMonths(current, 1) : addDays(current, 7);
  if (key === 'Home') return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return null;
}

export function itemsByDay(items: readonly BoardItem[]): Map<string, BoardItem[]> {
  const map = new Map<string, BoardItem[]>();
  for (const it of items) {
    if (!it.date) continue;
    const list = map.get(it.date);
    if (list) list.push(it);
    else map.set(it.date, [it]);
  }
  return map;
}

/** Index of the lane whose left edge is nearest to the scroll position (phone snap strip). */
export function nearestLane(offsets: readonly number[], scrollLeft: number): number {
  let best = 0;
  offsets.forEach((o, i) => {
    if (Math.abs(o - scrollLeft) < Math.abs((offsets[best] ?? 0) - scrollLeft)) best = i;
  });
  return best;
}

export type MoveKey = 'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown';

/**
 * Keyboard move of one card: Left and Right go to the neighbouring column (appended at its end),
 * Up and Down swap it with the card above or below in the same column. Returns null when the move
 * is impossible (first or last column, first or last card), so the caller can do nothing.
 */
export function moveByKey(
  items: readonly BoardItem[],
  columns: readonly string[],
  id: string,
  key: MoveKey,
): BoardItem[] | null {
  const card = items.find((i) => i.id === id);
  if (!card) return null;
  const col = card.column ?? columns[0] ?? '';
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    const target = columns[columns.indexOf(col) + (key === 'ArrowLeft' ? -1 : 1)];
    return target === undefined ? null : moveCard(items, id, target);
  }
  const list = cardsByColumn(items, columns)[col] ?? [];
  const at = list.findIndex((i) => i.id === id);
  if (key === 'ArrowUp') return at > 0 ? moveCard(items, id, col, list[at - 1]?.id) : null;
  if (at < 0 || at >= list.length - 1) return null;
  // Inserting before the card two places down lands the moved card just after its neighbour.
  return moveCard(items, id, col, list[at + 2]?.id);
}

/**
 * Days that Alt+Arrow moves a calendar item by: left and right one day, up and down one week.
 * Kept apart from ARROW_DAYS so focus moves and item moves never share a key meaning.
 */
export const ITEM_MOVE_DAYS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

/**
 * Put one item on another ISO day and return a new list (the same list when nothing changes).
 * BoardItem has no end date, so an item is one day and keeps its length by construction.
 */
export function rescheduleItem(items: readonly BoardItem[], id: string, iso: string): BoardItem[] {
  const hit = items.find((i) => i.id === id);
  if (!hit || hit.date === iso) return items as BoardItem[];
  return items.map((i) => (i.id === id ? { ...i, date: iso } : i));
}

/**
 * Selection after a click on a card. Shift or Ctrl/Cmd toggles the card in the selection and keeps the
 * others; a plain click clears the selection (the caller opens the card instead).
 */
export function selectionAfterClick(
  selected: readonly string[],
  id: string,
  modifier: boolean,
): string[] {
  if (!modifier) return [];
  return selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id];
}

/** Move every card in `ids` to `column`, each appended after the cards already there, in array order. */
export function moveMany(
  items: readonly BoardItem[],
  ids: readonly string[],
  column: string,
): BoardItem[] {
  const picked = new Set(ids);
  // Cards keep their array order, so the moved group lands in the same relative order it had.
  return items.reduce<BoardItem[]>(
    (list, it) => (picked.has(it.id) ? moveCard(list, it.id, column) : list),
    [...items],
  );
}

/** The list without the cards in `ids`. */
export function removeMany(items: readonly BoardItem[], ids: readonly string[]): BoardItem[] {
  const picked = new Set(ids);
  return items.filter((i) => !picked.has(i.id));
}
