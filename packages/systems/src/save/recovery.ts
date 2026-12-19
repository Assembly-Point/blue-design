/**
 * recovery.ts: restore points with a reason, crash detection, and the list of recent files.
 *
 * Context: ported from Chess (src/setup/backups.ts and src/ui/recovery.ts). Autosave keeps the latest
 * state; restore points are the extra copies a person reaches for after a mistake: taken on a timer
 * while they work, when they leave, before anything destructive (import, reset, restore), and right
 * after a crash. Each one says why it was taken, so "Before import" is easy to pick out.
 * What it implements:
 * - createRestorePoints(store, options): add(reason, data), list(), remove(id), latest(). Newest
 *   first, capped, skips a copy equal to the newest one, and on a full storage drops the oldest
 *   until it fits.
 * - createCrashGuard(store, options): open() says whether the last visit ended without closing
 *   (its heartbeat went quiet while still marked open), then beats every few seconds; close()
 *   marks a clean exit. Wire close() to pagehide.
 * - createRecentFiles(store, options): the files opened or saved lately, newest first, deduped by name.
 * Gotcha: every function takes an injected key-value store (the shared storage adapter in apps),
 * never localStorage directly, so "export my data" and "delete my data" cover these keys.
 */
import type { KeyValueStore } from './adapters';

/** The adapters' KeyValueStore plus removeItem, which clearing the recent files needs. */
export type RecoveryStore = KeyValueStore & { removeItem(key: string): void };

function readJson<T>(store: RecoveryStore, key: string, fallback: T): T {
  try {
    const raw = store.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    // A broken value must never stop the app from starting: treat it as empty.
    return fallback;
  }
}

function writeJson(store: RecoveryStore, key: string, value: unknown): boolean {
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ restore points */

export interface RestorePoint<T> {
  id: string;
  /** Epoch ms. */
  savedAt: number;
  /** Why it was taken: a code the app translates ("timer", "exit", "before-import", "crash"...). */
  reason: string;
  data: T;
}

export interface RestorePointOptions {
  key: string;
  /** Chess keeps 15: enough to step back an afternoon without filling the storage. */
  max?: number;
  now?: () => number;
}

export function createRestorePoints<T>(store: RecoveryStore, options: RestorePointOptions) {
  const max = options.max ?? 15;
  const now = options.now ?? Date.now;
  const isPoint = (value: unknown): value is RestorePoint<T> =>
    typeof value === 'object' &&
    value !== null &&
    typeof (value as RestorePoint<T>).id === 'string' &&
    typeof (value as RestorePoint<T>).savedAt === 'number' &&
    'data' in value;

  const list = (): RestorePoint<T>[] => {
    const stored = readJson<unknown>(store, options.key, []);
    return Array.isArray(stored)
      ? stored.filter(isPoint).sort((first, second) => second.savedAt - first.savedAt)
      : [];
  };

  /** Writes the list; on a quota error drops the oldest point and tries again, down to one. */
  const write = (points: RestorePoint<T>[]): boolean => {
    for (let kept = points.slice(0, max); ; kept = kept.slice(0, -1)) {
      if (writeJson(store, options.key, kept)) return true;
      if (kept.length <= 1) return false;
    }
  };

  return {
    list,
    latest: (): RestorePoint<T> | null => list()[0] ?? null,
    /** Adds a point; returns null when it equals the newest one (with dedupe) or storage refused it. */
    add(reason: string, data: T, { dedupe = true } = {}): RestorePoint<T> | null {
      const points = list();
      const serialized = JSON.stringify(data);
      if (dedupe && points[0] && JSON.stringify(points[0].data) === serialized) return null;
      const savedAt = now();
      const point: RestorePoint<T> = {
        id: `${savedAt.toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        savedAt,
        reason,
        // A deep copy, so later edits to the live document cannot change the saved point.
        data: JSON.parse(serialized) as T,
      };
      return write([point, ...points]) ? point : null;
    },
    remove(id: string): void {
      write(list().filter((point) => point.id !== id));
    },
  };
}

/* ------------------------------------------------------------------ crash guard */

export interface CrashGuardOptions {
  key: string;
  /** Heartbeat period. A visit is a crash when its last beat is older than staleMs. */
  beatMs?: number;
  staleMs?: number;
  now?: () => number;
}

interface SessionMark {
  open: boolean;
  beat: number;
}

export function createCrashGuard(store: RecoveryStore, options: CrashGuardOptions) {
  const beatMs = options.beatMs ?? 5000;
  // Three missed beats: a tab paused in the background for a moment is not a crash.
  const staleMs = options.staleMs ?? beatMs * 3;
  const now = options.now ?? Date.now;
  let timer: ReturnType<typeof setInterval> | undefined;
  const mark = (open: boolean) => writeJson(store, options.key, { open, beat: now() });

  return {
    /**
     * Call once at start. True when the previous visit never closed and its heartbeat went quiet.
     * A second tab of the same app beats too, so its open session is not mistaken for a crash.
     */
    open(): boolean {
      const previous = readJson<SessionMark | null>(store, options.key, null);
      const crashed = !!previous && previous.open && now() - previous.beat > staleMs;
      mark(true);
      clearInterval(timer);
      timer = setInterval(() => mark(true), beatMs);
      return crashed;
    },
    /** A clean exit. Call from pagehide (fires on mobile too, unlike beforeunload). */
    close(): void {
      clearInterval(timer);
      mark(false);
    },
  };
}

/* ------------------------------------------------------------------ recent files */

export interface RecentFile {
  name: string;
  /** Epoch ms of the last open or save. */
  at: number;
}

export function createRecentFiles(
  store: RecoveryStore,
  { key, max = 8, now = Date.now }: { key: string; max?: number; now?: () => number },
) {
  const list = (): RecentFile[] => {
    const stored = readJson<unknown>(store, key, []);
    return Array.isArray(stored)
      ? stored.filter(
          (entry): entry is RecentFile =>
            typeof entry?.name === 'string' && typeof entry?.at === 'number',
        )
      : [];
  };
  return {
    list,
    /** Moves the file to the top. Names compare without case, as Windows and macOS do. */
    touch(name: string): RecentFile[] {
      const lower = name.toLowerCase();
      const next = [
        { name, at: now() },
        ...list().filter((entry) => entry.name.toLowerCase() !== lower),
      ].slice(0, max);
      writeJson(store, key, next);
      return next;
    },
    forget(name: string): void {
      writeJson(
        store,
        key,
        list().filter((entry) => entry.name !== name),
      );
    },
    clear(): void {
      store.removeItem(key);
    },
  };
}
