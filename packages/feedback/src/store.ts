export type Level = 'info' | 'success' | 'warning' | 'error';

export interface Notification {
  id: string;
  level: Level;
  title: string;
  body?: string;
  /** Same key within the dedupe window folds into one entry with a count. */
  key?: string;
  at: number;
  count: number;
  read: boolean;
}

export interface NotifyInput {
  level?: Level;
  title: string;
  body?: string;
  key?: string;
}

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

export interface StoreOptions {
  storage?: StorageLike | null;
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
  clear(): void;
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

function parse(raw: string | null): Notification[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (n): n is Notification =>
        !!n && typeof n.id === 'string' && typeof n.title === 'string' && levels.includes(n.level),
    );
  } catch {
    return [];
  }
}

export function createNotificationStore(opts: StoreOptions = {}): NotificationStore {
  const {
    storage = null,
    storageKey = 'apds.inbox',
    now = Date.now,
    limit = 50,
    dedupeMs = 5000,
  } = opts;
  let items: Notification[] = parse(storage?.getItem(storageKey) ?? null);
  let seq = items.length;
  const subs = new Set<() => void>();
  const commit = (next: Notification[]) => {
    items = next;
    try {
      storage?.setItem(storageKey, JSON.stringify(items));
    } catch {
      // Quota or private mode: the inbox still works in memory.
    }
    for (const fn of subs) fn();
  };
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
        const merged: Notification = { ...dup, count: dup.count + 1, at, read: false };
        commit([merged, ...items.filter((n) => n.id !== dup.id)]);
        return merged;
      }
      const n: Notification = {
        id: `n${at.toString(36)}${(++seq).toString(36)}`,
        level,
        title,
        body: input.body,
        key: input.key,
        at,
        count: 1,
        read: false,
      };
      commit([n, ...items].slice(0, limit));
      return n;
    },
    markRead: (id) => commit(items.map((n) => (n.id === id ? { ...n, read: true } : n))),
    markAllRead: () => commit(items.map((n) => (n.read ? n : { ...n, read: true }))),
    remove: (id) => commit(items.filter((n) => n.id !== id)),
    clear: () => commit([]),
    unreadCount: () => items.filter((n) => !n.read).length,
  };
}

export function browserStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** Shared app-wide store, persisted in localStorage when available. */
export const notifications = createNotificationStore({ storage: browserStorage() });
