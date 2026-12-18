/**
 * store.ts: the notification history of an app (what the bell lists), kept in memory and saved.
 *
 * Where it lives: packages/feedback, the data side of the bell. announce() writes here and
 * Bell.tsx reads from here through useStore in hooks.ts.
 *
 * What it gives you: createNotificationStore(options) returns a store with notify(input),
 * markRead, markUnread, markAllRead, remove, clear, clearRead, unreadCount(), and
 * getState()/subscribe() for React. Each notification has a
 * level (info, success, warning, error), a title, an optional body, source, and href to open.
 * Persistence goes through a StorageLike object, so the browser's localStorage and a test
 * double are interchangeable.
 *
 * Worth knowing: a notification with the same key inside the dedupe window folds into the
 * existing entry and increases its count, instead of adding a new line. The list is capped, so
 * the history cannot grow without limit.
 */
import { localAdapter, registerKey, watchKey } from '@blue-design/core/storage';

export type Level = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  level: Level;
  title: string;
  body?: string;
  /** Same key within the dedupe window folds into one entry with a count. */
  key?: string;
  /** Where it came from (an app, a job, a person). Searchable and shown as a label. */
  source?: string;
  /** "Open" navigates here. Persisted. */
  href?: string;
  /** "Open" runs this instead of navigating. Lives in memory only, it is not persisted. */
  onOpen?: () => void;
  at: number;
  count: number;
  read: boolean;
}

export interface NotifyInput {
  level?: Level;
  title: string;
  body?: string;
  key?: string;
  source?: string;
  href?: string;
  onOpen?: () => void;
}

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export interface StoreOptions {
  storage?: StorageLike | null;
  /** Called with a listener when another tab changes the storage; returns the unsubscribe. */
  watch?: ((onChange: () => void) => () => void) | null;
  storageKey?: string;
  now?: () => number;
  /** Max inbox entries kept (oldest dropped). */
  limit?: number;
  /** Window in ms in which an identical key or title folds. */
  dedupeMs?: number;
}

export interface NotificationStore {
  getState(): readonly Notification[];
  subscribe(fn: () => void): () => void;
  notify(input: NotifyInput): Notification;
  markRead(id: string): void;
  markAllRead(): void;
  remove(id: string): void;
  markUnread(id: string): void;
  clear(): void;
  /** Removes every read entry and returns them, so Undo can `restore` them. */
  clearRead(): Notification[];
  /** Puts back entries removed by `remove`, `clear` or `clearRead` (Undo). Existing ids are left alone. */
  restore(items: readonly Notification[]): void;
  unreadCount(): number;
}

const levels: Level[] = ['info', 'success', 'warning', 'error'];

/** Messages are never shouted: fold ALL CAPS titles to sentence case. */
export function calm(text: string): string {
  const letters = text.replace(/[^\p{L}]/gu, '');
  if (letters.length < 4 || letters !== letters.toUpperCase()) return text;
  const lower = text.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

const VERSION = 2;
const valid = (n: unknown): n is Notification =>
  !!n &&
  typeof (n as Notification).id === 'string' &&
  typeof (n as Notification).title === 'string' &&
  levels.includes((n as Notification).level);

/** Reads `{v:2,items}`; a bare array is the old v1 shape and still loads. */
export function parseInbox(raw: string | null): Notification[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    const list = Array.isArray(data) ? data : (data as { items?: unknown })?.items;
    return Array.isArray(list) ? list.filter(valid) : [];
  } catch {
    return [];
  }
}

/**
 * Cross-tab merge: the other tab's list is the newest write, so it wins on what exists
 * (removals, read flags, order). In-memory `onOpen` handlers of matching local ids are kept.
 */
export function mergeRemote(
  local: readonly Notification[],
  remote: readonly Notification[],
): Notification[] {
  const byId = new Map(local.map((n) => [n.id, n]));
  return remote.map((n) => {
    const mine = byId.get(n.id);
    return mine?.onOpen ? { ...n, onOpen: mine.onOpen } : n;
  });
}

export function createNotificationStore(opts: StoreOptions = {}): NotificationStore {
  const {
    storage = null,
    watch = null,
    storageKey = 'apds.inbox.v2',
    now = Date.now,
    limit = 50,
    dedupeMs = 5000,
  } = opts;
  const legacyKey = storageKey.replace(/\.v\d+$/, '');
  let items: Notification[] = parseInbox(
    storage?.getItem(storageKey) ??
      (legacyKey !== storageKey ? storage?.getItem(legacyKey) : null) ??
      null,
  );
  let seq = items.length;
  const subs = new Set<() => void>();
  const emit = () => {
    for (const fn of subs) fn();
  };
  const commit = (next: Notification[]) => {
    items = next;
    try {
      storage?.setItem(storageKey, JSON.stringify({ v: VERSION, items }));
    } catch {
      // Quota or private mode: the inbox still works in memory.
    }
    emit();
  };
  watch?.(() => {
    const remote = parseInbox(storage?.getItem(storageKey) ?? null);
    items = mergeRemote(items, remote);
    emit();
  });
  return {
    getState: () => items,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    notify(input) {
      const at = now();
      const level = input.level ?? 'info';
      const title = calm(input.title);
      const key = input.key ?? `${level}:${title}`;
      const dup = items.find(
        (n) => (n.key ?? `${n.level}:${n.title}`) === key && at - n.at <= dedupeMs,
      );
      if (dup) {
        // The newest body and href win; the count stops at 999 so the badge stays short.
        const merged: Notification = {
          ...dup,
          body: input.body,
          href: input.href,
          count: Math.min(dup.count + 1, 999),
          at,
          read: false,
        };
        commit([merged, ...items.filter((n) => n.id !== dup.id)]);
        return merged;
      }
      const n: Notification = {
        id: `n${at.toString(36)}${(++seq).toString(36)}${Math.random().toString(36).slice(2, 5)}`,
        level,
        title,
        body: input.body,
        key: input.key,
        source: input.source,
        href: input.href,
        onOpen: input.onOpen,
        at,
        count: 1,
        read: false,
      };
      commit([n, ...items].slice(0, limit));
      return n;
    },
    markRead: (id) => commit(items.map((n) => (n.id === id ? { ...n, read: true } : n))),
    markUnread: (id) => commit(items.map((n) => (n.id === id ? { ...n, read: false } : n))),
    markAllRead: () => commit(items.map((n) => (n.read ? n : { ...n, read: true }))),
    remove: (id) => commit(items.filter((n) => n.id !== id)),
    clear: () => commit([]),
    clearRead() {
      const gone = items.filter((n) => n.read);
      if (gone.length) commit(items.filter((n) => !n.read));
      return gone;
    },
    restore(back) {
      const have = new Set(items.map((n) => n.id));
      const add = back.filter((n) => !have.has(n.id));
      if (add.length) commit([...items, ...add].sort((a, b) => b.at - a.at).slice(0, limit));
    },
    unreadCount: () => items.filter((n) => !n.read).length,
  };
}

/** Fires when another tab writes the given key (the `storage` event). */
export function watchStorageKey(key: string): (onChange: () => void) => () => void {
  return (onChange) =>
    watchKey(key, (c) => {
      if (c.remote) onChange();
    });
}

export function browserStorage(): StorageLike | null {
  return localAdapter();
}

// Own envelope ({ v, items }), read by parseInbox; the registry makes it exportable and deletable.
registerKey({
  key: 'apds.inbox.v2',
  version: 2,
  label: 'Notifications inbox',
  fallback: null,
  format: 'json',
});
registerKey({
  key: 'apds.inbox',
  version: 1,
  label: 'Notifications inbox (older key)',
  fallback: null,
  format: 'json',
  exportable: false,
});

/** Shared app-wide store, persisted in localStorage when available. */
export const notifications = createNotificationStore({
  storage: browserStorage(),
  watch: watchStorageKey('apds.inbox.v2'),
});
