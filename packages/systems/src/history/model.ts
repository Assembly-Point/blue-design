/**
 * model.ts: the version store behind the /history page. Append-only, framework-free.
 *
 * Where it lives: packages/systems/src/history. The page is apps/site/src/History.tsx.
 * Problem: people change settings and content and want to see who changed what, compare two
 * versions and go back. Nothing kept that record before.
 * What it does: every change is one entry {id, at, who, type, subject, before, after}. Entries
 * are only ever appended, never edited or removed. Filters, field diffs and the current value
 * of a subject are pure functions. Persistence goes through the shared localAdapter.
 * Gotcha: restoring a version appends a new "restore" entry, so the restore itself is in the
 * history and can be undone.
 */
import { localAdapter, type StorageAdapter } from '@blue-design/core/storage';

export const HISTORY_KEY = 'apds:history:v1';
export const HISTORY_TYPES = ['settings', 'content', 'restore'] as const;
export type HistoryType = (typeof HISTORY_TYPES)[number];

export interface HistoryEntry {
  id: string;
  /** Epoch milliseconds. */
  at: number;
  /** Who made the change, as a label (for example "this device"). */
  who: string;
  type: HistoryType;
  /** What changed, for example "settings.theme". Versions of one subject are compared. */
  subject: string;
  before: unknown;
  after: unknown;
}

export type NewEntry = Omit<HistoryEntry, 'id' | 'at'>;

export interface HistoryFilter {
  who?: string;
  type?: HistoryType;
  /** Inclusive local day, YYYY-MM-DD. */
  from?: string;
  /** Inclusive local day, YYYY-MM-DD. */
  to?: string;
}

export interface FieldDiff {
  field: string;
  left: string;
  right: string;
  changed: boolean;
}

export function newEntryId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Returns a new list with the entry added at the end. The input list is never changed. */
export function appendEntry(
  list: readonly HistoryEntry[],
  input: NewEntry,
  now: number = Date.now(),
  id: string = newEntryId(),
): HistoryEntry[] {
  return [...list, { ...input, id, at: now }];
}

function isEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.at === 'number' &&
    typeof v.who === 'string' &&
    typeof v.subject === 'string' &&
    typeof v.type === 'string' &&
    (HISTORY_TYPES as readonly string[]).includes(v.type)
  );
}

/** Reads the stored list. Anything unreadable becomes an empty history, never a crash. */
export function parseHistory(raw: string | null): HistoryEntry[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function loadHistory(adapter: StorageAdapter = localAdapter()): HistoryEntry[] {
  return parseHistory(adapter.getItem(HISTORY_KEY));
}

export function saveHistory(
  list: readonly HistoryEntry[],
  adapter: StorageAdapter = localAdapter(),
): void {
  adapter.setItem(HISTORY_KEY, JSON.stringify(list));
}

/** Adds one change to the stored history and returns the new list. */
export function recordChange(
  input: NewEntry,
  adapter: StorageAdapter = localAdapter(),
): HistoryEntry[] {
  const next = appendEntry(loadHistory(adapter), input);
  saveHistory(next, adapter);
  return next;
}

/** Local calendar day of a timestamp, YYYY-MM-DD. */
export function localDay(at: number): string {
  const d = new Date(at);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function filterEntries(
  list: readonly HistoryEntry[],
  filter: HistoryFilter,
): HistoryEntry[] {
  return list.filter((e) => {
    if (filter.who && e.who !== filter.who) return false;
    if (filter.type && e.type !== filter.type) return false;
    const day = localDay(e.at);
    if (filter.from && day < filter.from) return false;
    if (filter.to && day > filter.to) return false;
    return true;
  });
}

/** Newest first, without changing the input. */
export function newestFirst(list: readonly HistoryEntry[]): HistoryEntry[] {
  return [...list].sort((a, b) => b.at - a.at);
}

/** The value a subject has now: the "after" of its latest entry. Undefined when never changed. */
export function currentValue(list: readonly HistoryEntry[], subject: string): unknown {
  for (const entry of [...list].reverse()) {
    if (entry.subject === subject) return entry.after;
  }
  return undefined;
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : { value };
}

function show(value: unknown): string {
  if (value === undefined) return '';
  return typeof value === 'string' ? value : JSON.stringify(value);
}

/** Field by field comparison of two versions. Non-object versions compare as one field "value". */
export function diffVersions(left: unknown, right: unknown): FieldDiff[] {
  const a = asRecord(left);
  const b = asRecord(right);
  const fields = [...new Set([...Object.keys(a), ...Object.keys(b)])];
  return fields.map((field) => {
    const l = show(a[field]);
    const r = show(b[field]);
    return { field, left: l, right: r, changed: l !== r };
  });
}

/** Appends the entry that puts `value` back as the current value of `subject`. */
export function restoreVersion(
  list: readonly HistoryEntry[],
  subject: string,
  value: unknown,
  who: string,
  now: number = Date.now(),
): HistoryEntry[] {
  return appendEntry(
    list,
    { who, type: 'restore', subject, before: currentValue(list, subject), after: value },
    now,
  );
}
