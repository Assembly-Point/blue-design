/**
 * queue.ts: the list of actions made while offline, waiting to be sent in order.
 *
 * Where it lives: packages/feedback. Offline-first apps save each change locally, put the
 * action in this queue, and replay it when the connection returns. Offline.tsx shows the count.
 *
 * What it gives you: createPendingQueue<T>(initial) returns add(item), count() and
 * flush(send), plus getState() and subscribe() so React can follow it. flush runs send for each
 * item in order and returns how many succeeded.
 *
 * Worth knowing: flush stops at the first failure and keeps that item and everything after it,
 * so nothing is lost and the order of changes is preserved. Make send idempotent (safe to run
 * twice) because a retry can resend an action that half-succeeded.
 */
export interface PendingQueue<T> {
  getState(): readonly T[];
  subscribe(fn: () => void): () => void;
  add(item: T): void;
  /** Runs `send` for each item in order; keeps items that throw, stops at the first failure. */
  flush(send: (item: T) => Promise<void>): Promise<number>;
  count(): number;
}

/** Actions made while offline, replayed in order once back online. */
export function createPendingQueue<T>(initial: T[] = []): PendingQueue<T> {
  let items = [...initial];
  const subs = new Set<() => void>();
  const set = (n: T[]) => {
    items = n;
    for (const fn of subs) fn();
  };
  return {
    getState: () => items,
    count: () => items.length,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    add: (item) => set([...items, item]),
    async flush(send) {
      let sent = 0;
      while (items.length) {
        try {
          await send(items[0] as T);
        } catch {
          break;
        }
        set(items.slice(1));
        sent++;
      }
      return sent;
    },
  };
}
