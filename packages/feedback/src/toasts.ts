import type { Level } from './store';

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
  }): string;
  dismiss(id: string): void;
  /** Freezes every auto-dismiss clock (pointer over the stack, focus inside). */
  pause(): void;
  /** Restarts the clocks with the time each toast had left. */
  resume(): void;
  /** True while paused, so the progress bar can freeze too. */
  isPaused(): boolean;
}

export function createToastStore(now: () => number = Date.now): ToastStore {
  let items: Toast[] = [];
  let seq = 0;
  const subs = new Set<() => void>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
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
  const store: ToastStore = {
    getState: () => items,
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
    show({ level = 'info', title, body, ms = 4000, action, onExpire }) {
      // Identical plain toasts fold into one with a count; ones with an action or expiry stay apart.
      if (!action && !onExpire) {
        const dup = items.find((x) => !x.action && x.level === level && x.title === title && x.body === body);
        if (dup) {
          const t = timers.get(dup.id);
          if (t) clearTimeout(t);
          timers.delete(dup.id);
          set(items.map((x) => (x.id === dup.id ? { ...x, count: x.count + 1, ms, at: now() } : x)));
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
      set([...items, { id, level, title, body, ms, at: now(), count: 1, action: wrapped }]);
      if (ms > 0 && !paused) arm(id, ms);
      else if (ms > 0) left.set(id, ms);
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
      left.delete(id);
      started.delete(id);
      if (items.some((x) => x.id === id)) set(items.filter((x) => x.id !== id));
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
