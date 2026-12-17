/**
 * async.ts: the state machine behind every "run this, show the result" action.
 *
 * Where it lives: packages/feedback. It is plain TypeScript with no React, so the same runner
 * can drive a button, a background job or a test. useAsync in hooks.ts wraps it for React.
 *
 * What it gives you: createAsyncRunner(task) returns a runner with getState() and subscribe().
 * Its status moves through idle, pending, success, error and cancelled, and attempts counts
 * how many times the task has started (so Retry can show "attempt 2"). The result or the
 * error is kept in the state until the next run.
 *
 * Worth knowing: an older run cannot overwrite a newer one, because each run has its own
 * identity. Cancel aborts the in-flight call through its AbortSignal.
 */
export type AsyncStatus = 'idle' | 'pending' | 'success' | 'error' | 'cancelled';

export interface AsyncState<T> {
  status: AsyncStatus;
  data?: T;
  error?: Error;
  /** Number of attempts started so far. */
  attempts: number;
}

export interface AsyncRunner<T, A extends unknown[]> {
  getState(): AsyncState<T>;
  subscribe(fn: () => void): () => void;
  run(...args: A): Promise<T | undefined>;
  retry(): Promise<T | undefined>;
  cancel(): void;
  reset(): void;
}

type Task<T, A extends unknown[]> = (signal: AbortSignal, ...args: A) => Promise<T>;

const isAbort = (e: unknown) => e instanceof Error && e.name === 'AbortError';

/** Framework-free state machine behind useAsync and AsyncButton. Latest run wins. */
export function createAsyncRunner<T, A extends unknown[]>(task: Task<T, A>): AsyncRunner<T, A> {
  let state: AsyncState<T> = { status: 'idle', attempts: 0 };
  let ctrl: AbortController | null = null;
  let lastArgs: A | null = null;
  const subs = new Set<() => void>();
  const set = (next: AsyncState<T>) => {
    state = next;
    for (const fn of subs) fn();
  };
  const runner: AsyncRunner<T, A> = {
    getState: () => state,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    async run(...args) {
      ctrl?.abort();
      const mine = new AbortController();
      ctrl = mine;
      lastArgs = args;
      set({ status: 'pending', attempts: state.attempts + 1 });
      try {
        const data = await task(mine.signal, ...args);
        if (ctrl !== mine) return undefined;
        if (mine.signal.aborted) {
          set({ status: 'cancelled', attempts: state.attempts });
          return undefined;
        }
        set({ status: 'success', data, attempts: state.attempts });
        return data;
      } catch (e) {
        if (ctrl !== mine) return undefined;
        if (mine.signal.aborted || isAbort(e)) {
          set({ status: 'cancelled', attempts: state.attempts });
        } else {
          set({
            status: 'error',
            error: e instanceof Error ? e : new Error(String(e)),
            attempts: state.attempts,
          });
        }
        return undefined;
      }
    },
    retry: () => (lastArgs ? runner.run(...lastArgs) : Promise.resolve(undefined)),
    cancel() {
      if (state.status !== 'pending') return;
      ctrl?.abort();
      set({ status: 'cancelled', attempts: state.attempts });
    },
    reset() {
      ctrl?.abort();
      ctrl = null;
      set({ status: 'idle', attempts: 0 });
    },
  };
  return runner;
}
