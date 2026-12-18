/**
 * undoRestore.ts: shows the undos that survived a reload as inbox items, each with an Open action
 * that runs the undo.
 *
 * Where it lives: packages/feedback. Called once at app start, after every handler is registered
 * with registerUndoHandler (see apps/site/src/undoHandlers.ts).
 * Gotcha: the inbox item's action lives in memory, so it is rebuilt on each start; old items for
 * the same undo are replaced, never duplicated.
 */

import { notifications } from './store';
import { undoStore } from './undoStore';

const KEY_PREFIX = 'undo:';

export function restoreUndos(): void {
  for (const n of notifications.getState()) {
    if (n.key?.startsWith(KEY_PREFIX)) notifications.remove(n.id);
  }
  for (const entry of undoStore.list()) {
    const note = notifications.notify({
      level: 'info',
      title: entry.label,
      key: `${KEY_PREFIX}${entry.id}`,
      source: 'undo',
      onOpen: () => {
        notifications.remove(note.id);
        undoStore.undo(entry.id);
      },
    });
  }
}
