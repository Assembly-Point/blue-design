import { useCallback, useEffect, useState } from 'react';
import {
  createHistory,
  DEFAULT_CAP,
  type HistoryEntry,
  type HistoryState,
  jumpTo,
  pushState,
  redo as redoFn,
  timeline,
  undo as undoFn,
} from './history';
import { isEditable } from './shortcuts';

export interface UseHistory<T> {
  state: T;
  /** Records a whole new state with a label for the history panel. */
  set: (next: T, label: string) => void;
  undo: () => void;
  redo: () => void;
  jump: (id: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  history: HistoryState<T>;
  entries: HistoryEntry<T>[];
}

/** Undo/redo over whole states: past/future stacks, capped at 100 by default. */
export function useHistory<S>(
  initial: S,
  opts: { cap?: number; label?: string; eq?: (a: S, b: S) => boolean } = {},
): UseHistory<S> {
  const cap = opts.cap ?? DEFAULT_CAP;
  const [history, setH] = useState(() => createHistory(initial, opts.label ?? ''));
  const eq = opts.eq;
  const set = useCallback(
    (next: S, label: string) => setH((h) => pushState(h, next, label, cap, eq)),
    [cap, eq],
  );
  const undo = useCallback(() => setH(undoFn), []);
  const redo = useCallback(() => setH(redoFn), []);
  const jump = useCallback((id: number) => setH((h) => jumpTo(h, id)), []);

  // Ctrl+Z, Ctrl+Shift+Z and Ctrl+Y in capture phase, left alone inside text fields (they have their own undo).
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isEditable(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === 'z') {
        e.preventDefault();
        setH(e.shiftKey ? redoFn : undoFn);
      } else if (k === 'y') {
        e.preventDefault();
        setH(redoFn);
      }
    };
    document.addEventListener('keydown', on, true);
    return () => document.removeEventListener('keydown', on, true);
  }, []);

  return {
    state: history.present.state,
    set,
    undo,
    redo,
    jump,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    history,
    entries: timeline(history),
  };
}
