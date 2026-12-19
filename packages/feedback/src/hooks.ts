/**
 * hooks.ts: the React glue of the feedback kit (stores, the network, focus and async actions).
 *
 * Where it lives: packages/feedback. The components (Bell, Sheet, Offline, AsyncButton and
 * the rest) are thin views; the logic they need to talk to the stores and the browser lives here.
 *
 * What it gives you: useStore(store) subscribes to any store from store.ts, toasts.ts or
 * queue.ts with useSyncExternalStore. useOnline() and usePendingCount(queue) track the network
 * and the waiting actions. useToastCount() counts visible toasts. useAsync() runs an action
 * with the state machine from async.ts. useBackToClose() makes the Android back button close
 * a popup, and useFocusTrap() and useFocusRestore() keep keyboard focus inside a popup and
 * return it to the button that opened it.
 *
 * Worth knowing: hooks read the stores through their getState and subscribe methods, so a
 * new store only has to offer those two methods to work with useStore.
 */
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

const FOCUSABLE =
  'button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[href],[tabindex]:not([tabindex="-1"])';

/** Keeps Tab inside `ref` while open. */
export function useFocusTrap(open: boolean, ref: React.RefObject<HTMLElement | null>): void {
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !ref.current) return;
      const f = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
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

/** How many open popups hold each element inert, so nested popups restore the page in order. */
const inertHolds = new Map<HTMLElement, number>();

/**
 * Makes the page behind a popup inert while it is open: the popup's own portal stays usable,
 * and every other top-level element ignores pointer, focus and screen reader access.
 * Only for popups rendered into document.body (portals).
 */
export function useInertOthers(open: boolean, ref: React.RefObject<HTMLElement | null>): void {
  useEffect(() => {
    if (!open) return;
    const panel = ref.current;
    const held = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.contains(panel),
    );
    for (const el of held) {
      const count = inertHolds.get(el) ?? 0;
      if (count === 0) el.setAttribute('inert', '');
      inertHolds.set(el, count + 1);
    }
    return () => {
      for (const el of held) {
        const count = (inertHolds.get(el) ?? 1) - 1;
        if (count > 0) {
          inertHolds.set(el, count);
          continue;
        }
        inertHolds.delete(el);
        el.removeAttribute('inert');
      }
    };
  }, [open, ref]);
}
