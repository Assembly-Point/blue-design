import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { type AsyncRunner, type AsyncState, createAsyncRunner } from './async';
import type { PendingQueue } from './queue';
import { toasts } from './toasts';

interface Subscribable<S> {
  getState(): S;
  subscribe(fn: () => void): () => void;
}

export function useStore<S>(store: Subscribable<S>): S {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

const subscribeOnline = (fn: () => void) => {
  window.addEventListener('online', fn);
  window.addEventListener('offline', fn);
  return () => {
    window.removeEventListener('online', fn);
    window.removeEventListener('offline', fn);
  };
};
const getOnline = () => navigator.onLine;
const serverOnline = () => true;

export function useOnline(): boolean {
  return useSyncExternalStore(subscribeOnline, getOnline, serverOnline);
}

export function usePendingCount<T>(queue: PendingQueue<T>): number {
  return useStore(queue).length;
}

/** Number of toasts currently visible in `store` (defaults to the shared toast store). */
export function useToastCount(store: Subscribable<readonly unknown[]> = toasts): number {
  return useStore(store).length;
}

/**
 * While `open`, the browser Back button closes the overlay instead of leaving the page.
 * Closing any other way removes the extra history entry again.
 */
export function useBackToClose(open: boolean, onClose: () => void): void {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const marker = { apdsOverlay: Math.random() };
    history.pushState(marker, '');
    let poppedByBack = false;
    const onPop = () => {
      poppedByBack = true;
      close.current();
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      if (!poppedByBack && history.state?.apdsOverlay === marker.apdsOverlay) history.back();
    };
  }, [open]);
}

export function useAsync<T, A extends unknown[]>(
  task: (signal: AbortSignal, ...args: A) => Promise<T>,
): AsyncState<T> & Pick<AsyncRunner<T, A>, 'run' | 'retry' | 'cancel' | 'reset'> {
  const taskRef = useRef(task);
  taskRef.current = task;
  const [runner] = useState(() => createAsyncRunner<T, A>((s, ...a) => taskRef.current(s, ...a)));
  const state = useStore(runner);
  useEffect(() => () => runner.cancel(), [runner]);
  return useMemo(
    () => ({
      ...state,
      run: runner.run,
      retry: runner.retry,
      cancel: runner.cancel,
      reset: runner.reset,
    }),
    [state, runner],
  );
}

/** Moves focus into `ref` on open and gives it back to the opener on close. */
export function useFocusRestore(open: boolean, ref: React.RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const target =
      el?.querySelector<HTMLElement>(
        '[autofocus],[data-autofocus],input,button,[href],[tabindex]',
      ) ?? el;
    target?.focus();
    return () => opener?.focus?.();
  }, [open, ref]);
}

/** Keeps Tab inside `ref` while open. */
export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>): void {
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [
        ...ref.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input:not([disabled]),[href],[tabindex]:not([tabindex="-1"])',
        ),
      ];
      if (!f.length) return;
      const first = f[0] as HTMLElement;
      const last = f[f.length - 1] as HTMLElement;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [ref],
  );
  useEffect(() => {
    if (!open) return;
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onKey]);
}
