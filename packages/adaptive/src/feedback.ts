import { announce } from '@apds/feedback';
import { getAdaptive } from './adaptive';

/**
 * Connects automatic mode changes to @apds/feedback: a toast at the top right with Undo,
 * and a line in the bell inbox. Call once at boot; returns a function that disconnects.
 */
export function connectAdaptiveToFeedback(): () => void {
  const c = getAdaptive();
  c.setNotifier({
    undoable: ({ title, onUndo, label }) =>
      announce({
        title,
        source: 'performance',
        action: { label: label ?? 'Undo', run: onUndo },
      }),
  });
  return () => c.setNotifier(null);
}
