/**
 * feedback.ts: announces automatic performance changes to the user
 * When the page switches mode by itself, the person should hear about it in a calm, reversible way.
 * connectAdaptiveToFeedback() subscribes to the controller and sends a toast through @blue-design/feedback, with an Undo button.
 * The message text comes from the controller's change description, so the wording stays in the caller's language.
 * It returns a function that disconnects the subscription, which apps call when they unmount.
 * Use this helper rather than calling toasts yourself, so every automatic change looks the same across apps.
 */

import { announce } from '@blue-design/feedback';
import { getAdaptive } from './adaptive';

/**
 * Connects automatic mode changes to @blue-design/feedback: a toast at the top right with Undo,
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
