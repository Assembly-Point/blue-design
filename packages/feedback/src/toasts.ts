import type { Level } from './store';

export interface ToastAction {
  label: string;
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
  }): string;
  dismiss(id: string): void;
}

export function createToastStore(now: () => number = Date.now): ToastStore {
  let items: Toast[] = [];
  let seq = 0;
  const subs = new Set<() => void>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const expire = new Map<string, () => void>();
  const set = (n: Toast[]) => {
    items = n;
    for (const fn of subs) fn();
  };
  const store: ToastStore = {
    getState: () => items,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    show({ level = 'info', title, body, ms = 4000, action, onExpire }) {
      const id = `t${++seq}`;
      if (onExpire) expire.set(id, onExpire);
      const wrapped = action && {
        label: action.label,
        run: () => {
          expire.delete(id);
          action.run();
          store.dismiss(id);
        },
      };
      set([...items, { id, level, title, body, ms, at: now(), action: wrapped }]);
      if (ms > 0) {
        timers.set(
          id,
          setTimeout(() => {
            const fn = expire.get(id);
            expire.delete(id);
            store.dismiss(id);
            fn?.();
          }, ms),
        );
      }
      return id;
    },
    undoable({ title, onUndo, onCommit, ms = 6000, label = 'Undo' }) {
      return store.show({
        title,
        ms,
        action: { label, run: onUndo },
        onExpire: onCommit,
      });
    },
    dismiss(id) {
      const t = timers.get(id);
      if (t) clearTimeout(t);
      timers.delete(id);
      expire.delete(id);
      if (items.some((x) => x.id === id)) set(items.filter((x) => x.id !== id));
    },
  };
  return store;
}

/** Shared app-wide toast store. */
export const toasts = createToastStore();
