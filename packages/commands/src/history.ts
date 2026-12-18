/**
 * history.ts: a pure undo and redo stack with labelled steps, plus a timeline and a diff helper
 *
 * Context: the editors and the builder in Blue Design apps let people undo, redo and look back at earlier
 * versions. This file keeps that logic free of React: the history is plain data, and each change
 * is a whole new state, so jumping back is just picking an older one.
 * What it implements: createHistory() starts a stack from an initial state. pushState() records a
 * new state with a label, clears the redo branch, caps the past at 100 steps, and ignores a state
 * equal to the current one. undo, redo and jumpTo move through the stack. timeline() lists the
 * steps for a history panel, filterEntries() narrows them, and diffLines() compares two texts line
 * by line for the diff view.
 * Gotcha: states are compared and kept by reference, so pass immutable values or a custom equality.
 */
export interface HistoryEntry<T> {
  id: number;
  label: string;
  state: T;
  at: number;
}

export interface HistoryState<T> {
  past: HistoryEntry<T>[];
  present: HistoryEntry<T>;
  future: HistoryEntry<T>[];
  nextId: number;
}

export const DEFAULT_CAP = 100;

export function createHistory<T>(initial: T, label = ''): HistoryState<T> {
  return {
    past: [],
    present: { id: 0, label, state: initial, at: Date.now() },
    future: [],
    nextId: 1,
  };
}

/** Records a new whole state. Clears redo, caps past at `cap`. Identical states are ignored. */
export function pushState<T>(
  h: HistoryState<T>,
  state: T,
  label: string,
  cap = DEFAULT_CAP,
  eq: (a: T, b: T) => boolean = Object.is,
): HistoryState<T> {
  if (eq(h.present.state, state)) return h;
  const past = [...h.past, h.present];
  while (past.length > cap) past.shift();
  return {
    past,
    present: { id: h.nextId, label, state, at: Date.now() },
    future: [],
    nextId: h.nextId + 1,
  };
}

export function undo<T>(h: HistoryState<T>): HistoryState<T> {
  const prev = h.past[h.past.length - 1];
  if (!prev) return h;
  return { ...h, past: h.past.slice(0, -1), present: prev, future: [h.present, ...h.future] };
}

export function redo<T>(h: HistoryState<T>): HistoryState<T> {
  const next = h.future[0];
  if (!next) return h;
  return { ...h, past: [...h.past, h.present], present: next, future: h.future.slice(1) };
}

/** Moves the present to the entry with this id, keeping the whole timeline. */
export function jumpTo<T>(h: HistoryState<T>, id: number): HistoryState<T> {
  const all = [...h.past, h.present, ...h.future];
  const i = all.findIndex((e) => e.id === id);
  const at = all[i];
  if (!at) return h;
  return { ...h, past: all.slice(0, i), present: at, future: all.slice(i + 1) };
}

export const timeline = <T>(h: HistoryState<T>) => [...h.past, h.present, ...h.future];

export interface HistoryFilter {
  /** Case-insensitive text matched against the step label. */
  text?: string;
  /** Inclusive epoch ms bounds on `at`. */
  from?: number;
  to?: number;
}

/** Keeps the entries whose label matches the text and whose time is inside [from, to]. */
export function filterEntries<T>(entries: HistoryEntry<T>[], f: HistoryFilter): HistoryEntry<T>[] {
  const q = (f.text ?? '').trim().toLowerCase();
  return entries.filter(
    (e) =>
      (!q || e.label.toLowerCase().includes(q)) &&
      (f.from === undefined || e.at >= f.from) &&
      (f.to === undefined || e.at <= f.to),
  );
}

export type DiffOp = { kind: 'same' | 'add' | 'del'; text: string };

/** Line diff by longest common subsequence, for the before/after view. */
export function diffLines(before: string, after: string): DiffOp[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      (dp[i] as number[])[j] =
        a[i] === b[j]
          ? ((dp[i + 1] as number[])[j + 1] as number) + 1
          : Math.max((dp[i + 1] as number[])[j] as number, (dp[i] as number[])[j + 1] as number);
    }
  }
  const out: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ kind: 'same', text: a[i] as string });
      i++;
      j++;
    } else if (((dp[i + 1] as number[])[j] as number) >= ((dp[i] as number[])[j + 1] as number)) {
      out.push({ kind: 'del', text: a[i++] as string });
    } else {
      out.push({ kind: 'add', text: b[j++] as string });
    }
  }
  while (i < a.length) out.push({ kind: 'del', text: a[i++] as string });
  while (j < b.length) out.push({ kind: 'add', text: b[j++] as string });
  return out;
}

export const stringify = (s: unknown) =>
  typeof s === 'string' ? s : (JSON.stringify(s, null, 2) ?? '');
