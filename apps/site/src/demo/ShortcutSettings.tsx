/**
 * ShortcutSettings.tsx: the Shortcuts section of the Settings window. Lets the person record a new key
 * for each action, reset one action, or reset all.
 *
 * Context: the bindings live in shortcutStore.ts and are read by the global listeners, so a change
 * applies at once. Esc cancels a recording, so Esc itself cannot be bound.
 */
import { Button } from '@apds/ui';
import { Keyboard, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useShortcutT } from '../shortcutI18n';
import {
  bindingFromEvent,
  getShortcut,
  isShortcutCustom,
  resetShortcut,
  SHORTCUT_ACTIONS,
  type ShortcutAction,
  setShortcut,
  useShortcuts,
} from '../shortcutStore';

export function ShortcutSettings() {
  const t = useShortcutT();
  useShortcuts();
  const [recording, setRecording] = useState<ShortcutAction | null>(null);

  useEffect(() => {
    if (!recording) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setRecording(null);
        return;
      }
      const binding = bindingFromEvent(e);
      if (!binding) return;
      setShortcut(recording, binding);
      setRecording(null);
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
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
              <Button icon={<RotateCcw size={16} />} onClick={() => resetShortcut(action)}>
                {t('reset')}
              </Button>
            )}
          </span>
        </div>
      ))}
      {SHORTCUT_ACTIONS.some(isShortcutCustom) && (
        <div>
          <Button icon={<RotateCcw size={16} />} onClick={() => resetShortcut()}>
            {t('reset.all')}
          </Button>
        </div>
      )}
    </section>
  );
}
