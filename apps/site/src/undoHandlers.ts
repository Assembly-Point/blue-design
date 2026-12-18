/**
 * undoHandlers.ts: the named undo handlers of the site. An undo saved across a reload stores the
 * handler NAME, so every name used with toasts.undoable({ persist }) is registered here, once,
 * before restoreUndos() runs at startup.
 *
 * Where it lives: apps/site/src, called by main.tsx. Add a handler here, never inline in a page.
 */
import { type JsonValue, registerUndoHandler, restoreUndos } from '@apds/feedback';
import { restoreProfile } from './demo/profileStore';
import { applyStoredBindings, type StoredBindings } from './shortcutStore';

export const UNDO_SHORTCUT_BINDINGS = 'shortcuts.restoreBindings';

export function registerAppUndoHandlers(): void {
  registerUndoHandler(UNDO_SHORTCUT_BINDINGS, (p) =>
    applyStoredBindings(p as unknown as StoredBindings),
  );
  registerUndoHandler('profile.restore', (p) => restoreProfile(p as JsonValue));
}

/** Call once at app start, after the handlers are registered. */
export function startUndoRestore(): void {
  registerAppUndoHandlers();
  restoreUndos();
}
