/**
 * toasts.ts: the short messages that pop up for a few seconds ("Saved", "Deleted, Undo?").
 *
 * Where it lives: packages/feedback. announce() feeds this store, and ToastHost.tsx draws the
 * toasts on screen. Toasts are for quick feedback; anything the person must read later goes
 * to the notification store (store.ts) too.
 *
 * What it gives you: createToastStore(now) returns a store with add (ToastInput), dismiss and
 * getState()/subscribe() for React. A toast can carry one action button, such as Undo or Open
 * (ToastAction). The store keeps at most MAX_TOASTS (20) at once, dropping the oldest.
 *
 * Worth knowing: the clock is passed in as now (default Date.now), so a test can control time
 * and check when a toast expires without waiting.
 */
import type { Level } from './store';
import { type JsonValue, undoStore } from './undoStore';

export interface ToastAction {
  label: string;
  /** Icon on the button: arrow for Open (default Undo). */
  icon?: 'open' | 'undo';
  run: () => void;
}

export interface Toast {
  id: string;
  level: Level;
  title: string;
  body?: string;
  /** 0 keeps it until dismissed. */
  ms: number;
  at: number;
  /** How many identical toasts folded into this one (shown as "(2)"). */
  count: number;
  action?: ToastAction;
}

export interface ToastInput {
  level?: Level;
  title: string;
  body?: string;
  ms?: number;
  action?: ToastAction;
  /** Runs when the toast ends without its action being used (timeout). */
  onExpire?: () => void;
}

export interface ToastStore {
  getState(): readonly Toast[];
  subscribe(fn: () => void): () => void;
  show(input: ToastInput): string;
  /**
   * Reversible action: the change is already applied, the snackbar offers Undo.
   * Undo calls `onUndo`; running out the clock calls `onCommit`.
   */
  undoable(o: {
    title: string;
    onUndo: () => void;
    onCommit?: () => void;
    ms?: number;
    label?: string;
    /** Keeps the undo across a reload: the handler name must be registered with registerUndoHandler. */
    persist?: { name: string; payload: JsonValue };
  }): string;
  dismiss(id: string): void;
  /** Removes every toast at once, without running their onExpire. */
  dismissAll(): void;
  /** Freezes every auto-dismiss clock (pointer over the stack, focus inside). */
  pause(): void;
  /** Restarts the clocks with the time each toast had left. */
  resume(): void;
  /** True while paused, so the progress bar can freeze too. */
  isPaused(): boolean;
}

/** Most toasts kept at once; the oldest is dropped beyond this. */
export const MAX_TOASTS = 20;

export function createToastStore(now: () => number = Date.now): ToastStore {
  let items: Toast[] = [];
  let seq = 0;
  const subs = new Set<() => void>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const dropOnDismiss = new Map<string, () => void>();
  const expire = new Map<string, () => void>();
  const left = new Map<string, number>();
  const started = new Map<string, number>();
  let paused = false;
  const arm = (id: string, ms: number) => {
    started.set(id, Date.now());
    left.set(id, ms);
    timers.set(
      id,
      setTimeout(() => {
        const fn = expire.get(id);
        expire.delete(id);
        store.dismiss(id);
        fn?.();
      }, ms),
    );
  };
  const set = (n: Toast[]) => {
    items = n;
    for (const fn of subs) fn();
  };
  /** Stops every clock and forgets everything kept for one toast (no onExpire). */
  const forget = (id: string) => {
    const t = timers.get(id);
    if (t) clearTimeout(t);
    timers.delete(id);
    expire.delete(id);
    left.delete(id);
    started.delete(id);
  };
  const store: ToastStore = {
    getState: () => items,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    show({ level = 'info', title, body, ms = level === 'error' ? 8000 : 4000, action, onExpire }) {
      // Identical plain toasts fold into one with a count; ones with an action or expiry stay apart.
      if (!action && !onExpire) {
        const dup = items.find(
          (x) => !x.action && x.level === level && x.title === title && x.body === body,
        );
        if (dup) {
          const t = timers.get(dup.id);
          if (t) clearTimeout(t);
          timers.delete(dup.id);
          set(
            items.map((x) => (x.id === dup.id ? { ...x, count: x.count + 1, ms, at: now() } : x)),
          );
          if (ms > 0 && !paused) arm(dup.id, ms);
          else if (ms > 0) left.set(dup.id, ms);
          else left.delete(dup.id);
          return dup.id;
        }
      }
      const id = `t${++seq}`;
      if (onExpire) expire.set(id, onExpire);
      const wrapped = action && {
        label: action.label,
        icon: action.icon,
        run: () => {
          expire.delete(id);
          action.run();
          store.dismiss(id);
        },
      };
      const next = [...items, { id, level, title, body, ms, at: now(), count: 1, action: wrapped }];
      for (const old of next.splice(0, Math.max(0, next.length - MAX_TOASTS))) forget(old.id);
      set(next);
      if (ms > 0 && !paused) arm(id, ms);
      else if (ms > 0) left.set(id, ms);
      return id;
    },
    undoable({ title, onUndo, onCommit, ms = 6000, label = 'Undo', persist }) {
      const entryId = persist
        ? undoStore.push({ label: title, handler: persist.name, payload: persist.payload })
        : undefined;
      const drop = () => {
        if (entryId) undoStore.remove(entryId);
      };
      const id = store.show({
        title,
        ms,
        action: {
          label,
          run: () => {
            drop();
            onUndo();
          },
        },
        onExpire: () => {
          drop();
          onCommit?.();
        },
      });
      if (entryId) dropOnDismiss.set(id, drop);
      return id;
    },
    dismiss(id) {
      dropOnDismiss.get(id)?.();
      dropOnDismiss.delete(id);
      forget(id);
      if (items.some((x) => x.id === id)) set(items.filter((x) => x.id !== id));
    },
    dismissAll() {
      for (const x of items) forget(x.id);
      for (const drop of dropOnDismiss.values()) drop();
      dropOnDismiss.clear();
      set([]);
    },
    pause() {
      if (paused) return;
      paused = true;
      for (const [id, t] of timers) {
        clearTimeout(t);
        left.set(id, Math.max(200, (left.get(id) ?? 0) - (Date.now() - (started.get(id) ?? 0))));
      }
      timers.clear();
      for (const fn of subs) fn();
    },
    resume() {
      if (!paused) return;
      paused = false;
      for (const [id, ms] of left) if (!timers.has(id)) arm(id, ms);
      for (const fn of subs) fn();
    },
    isPaused: () => paused,
  };
  return store;
}

/** Shared app-wide toast store. */
export const toasts = createToastStore();
