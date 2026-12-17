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
