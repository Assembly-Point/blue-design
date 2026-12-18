/**
 * undoStore.ts: the undo stack kept across a page reload, for up to 24 hours.
 *
 * Where it lives: packages/feedback. toasts.undoable shows Undo for a few seconds; this store
 * remembers the same kind of undo so it can still be used after a reload.
 *
 * What it gives you: createUndoStore({ storage }) returns a store with push(), list(), undo(id),
 * remove(id) and subscribe(). Each entry is { id, label, handler, payload, at }. The handler is
 * the NAME of a function registered with registerUndoHandler(); a function is never saved. The
 * payload must be JSON. At most MAX_UNDOS (20) entries are kept, and entries older than 24 h
 * are dropped on read.
 *
 * Worth knowing: on startup the stack is read back from storage. undo() works only when the
 * handler has been registered again (the app does that at startup, before the person can click).
 * An entry whose handler is not registered stays in the list, so it is not lost by mistake.
 */
import { browserStorage, type StorageLike } from './store';

export type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };

export interface UndoEntry {
  id: string;
  label: string;
  /** Name of a handler registered with registerUndoHandler. */
  handler: string;
  payload: JsonValue;
  /** When the change was made (ms since epoch). */
  at: number;
}

export type UndoHandler = (payload: JsonValue) => void;

export const MAX_UNDOS = 20;
export const UNDO_TTL_MS = 24 * 60 * 60 * 1000;
export const UNDO_STORAGE_KEY = 'apds:undo';

const handlers = new Map<string, UndoHandler>();

/** Registers (or replaces) the function an undo entry names. Call it at startup, before any undo. */
export function registerUndoHandler(name: string, fn: UndoHandler): void {
  handlers.set(name, fn);
}

export interface UndoStoreOptions {
  storage: StorageLike | null;
  now?: () => number;
  storageKey?: string;
}

export interface UndoStore {
  /** Adds an undo to the top of the stack and returns its id. Throws if the payload is not JSON. */
  push(input: { label: string; handler: string; payload: JsonValue }): string;
  /** Live entries, oldest first. */
  list(): readonly UndoEntry[];
  /** Runs the entry's handler and removes it. False when the entry or its handler is missing. */
  undo(id: string): boolean;
  remove(id: string): void;
  subscribe(fn: () => void): () => void;
}

function isEntry(value: unknown): value is UndoEntry {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.label === 'string' &&
    typeof v.handler === 'string' &&
    typeof v.at === 'number' &&
    'payload' in v
  );
}

/** Reads the saved stack, dropping anything malformed or older than the 24 h window. */
function readEntries(storage: StorageLike | null, key: string, now: number): UndoEntry[] {
  try {
    const raw = storage?.getItem(key);
    const value: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) return [];
    return value
      .filter(isEntry)
      .filter((e) => now - e.at < UNDO_TTL_MS)
      .slice(-MAX_UNDOS);
  } catch {
    return [];
  }
}

export function createUndoStore(options: UndoStoreOptions): UndoStore {
  const { storage, now = Date.now, storageKey = UNDO_STORAGE_KEY } = options;
  const subs = new Set<() => void>();
  let seq = 0;
  let entries = readEntries(storage, storageKey, now());

  const save = () => {
    try {
      storage?.setItem(storageKey, JSON.stringify(entries));
    } catch {
      // Storage full or blocked: the undo still works until the page reloads.
    }
  };
  const set = (next: UndoEntry[]) => {
    entries = next;
    save();
    for (const fn of subs) fn();
  };

  return {
    push({ label, handler, payload }) {
      JSON.stringify(payload); // throws for values that cannot be saved
      const id = `u${now().toString(36)}${(++seq).toString(36)}`;
      set([...entries, { id, label, handler, payload, at: now() }].slice(-MAX_UNDOS));
      return id;
    },
    list() {
      const cutoff = now() - UNDO_TTL_MS;
      return entries.filter((e) => e.at >= cutoff);
    },
    undo(id) {
      const entry = entries.find((e) => e.id === id);
      const fn = entry && handlers.get(entry.handler);
      if (!entry || !fn) return false;
      set(entries.filter((e) => e.id !== id));
      fn(entry.payload);
      return true;
    },
    remove(id) {
      if (entries.some((e) => e.id === id)) set(entries.filter((e) => e.id !== id));
    },
    subscribe(fn) {
      subs.add(fn);
      return () => void subs.delete(fn);
    },
  };
}

/** App-wide undo stack, saved in localStorage (same storage as the inbox). */
export const undoStore: UndoStore = createUndoStore({ storage: browserStorage() });
