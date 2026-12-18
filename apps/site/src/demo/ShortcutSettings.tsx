/**
 * ShortcutSettings.tsx: the Shortcuts section of the Settings window. Lets the person record a new key
 * for each action, reset one action, or reset all.
 *
 * Context: the bindings live in shortcutStore.ts and are read by the global listeners, so a change
 * applies at once. Esc cancels a recording, so Esc itself cannot be bound.
 */
import { type JsonValue, toasts } from '@apds/feedback';
import { Button } from '@apds/ui';
import { Keyboard, RotateCcw, Undo2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useShortcutT } from '../shortcutI18n';
import {
  bindingFromEvent,
  getShortcut,
  getStoredBindings,
  isShortcutCustom,
  resetShortcut,
  SHORTCUT_ACTIONS,
  type ShortcutAction,
  setShortcut,
  undoShortcutReset,
  useCanUndoShortcutReset,
  useShortcuts,
} from '../shortcutStore';
import { UNDO_SHORTCUT_BINDINGS } from '../undoHandlers';

/** Resets now and offers Undo in a toast; Undo puts back the bindings from before the reset. */
function resetWithUndo(title: string, undoLabel: string, action?: ShortcutAction): void {
  // The snapshot is saved, so Undo still works after a reload (handler UNDO_SHORTCUT_BINDINGS).
  const snapshot = JSON.parse(JSON.stringify(getStoredBindings())) as JsonValue;
  resetShortcut(action);
  toasts.undoable({
    title,
    label: undoLabel,
    onUndo: undoShortcutReset,
    persist: { name: UNDO_SHORTCUT_BINDINGS, payload: snapshot },
  });
}

export function ShortcutSettings() {
  const t = useShortcutT();
  useShortcuts();
  const canUndo = useCanUndoShortcutReset();
  const [recording, setRecording] = useState<ShortcutAction | null>(null);

  useEffect(() => {
    if (!recording) return;
    // Window capture runs before the palette's document-capture listener, so Ctrl+K is recorded, not toggled.
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === 'Escape') {
        setRecording(null);
        return;
      }
      const binding = bindingFromEvent(e);
      if (!binding) return;
      setShortcut(recording, binding);
      setRecording(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [recording]);

  return (
    <section aria-label={t('title')} style={{ display: 'grid', gap: 12 }}>
      {SHORTCUT_ACTIONS.map((action) => (
        <div
          key={action}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <span>{t(`action.${action}`)}</span>
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <kbd>{recording === action ? t('recording') : getShortcut(action)}</kbd>
            <Button
              icon={<Keyboard size={16} />}
              aria-pressed={recording === action}
              onClick={() => setRecording(recording === action ? null : action)}
            >
              {t('record')}
            </Button>
            {isShortcutCustom(action) && (
              <Button
                icon={<RotateCcw size={16} />}
                onClick={() => resetWithUndo(t('Shortcut.Reset.Done'), t('reset.undo'), action)}
              >
                {t('reset')}
              </Button>
            )}
          </span>
        </div>
      ))}
      {SHORTCUT_ACTIONS.some(isShortcutCustom) && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Button
            icon={<RotateCcw size={16} />}
            onClick={() => resetWithUndo(t('Shortcut.Reset.Done'), t('reset.undo'))}
          >
            {t('reset.all')}
          </Button>
        </div>
      )}
      {canUndo && (
        <div>
          <Button icon={<Undo2 size={16} />} onClick={undoShortcutReset}>
            {t('reset.undo')}
          </Button>
        </div>
      )}
    </section>
  );
}
