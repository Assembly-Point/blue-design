import { useState, useSyncExternalStore } from 'react';
import { useT } from './catalog';
import { UpdateStrip } from './Update';
import { canReload } from './unsaved-guard';
import { getUpdateWaiting, subscribeUpdateWaiting } from './update-store';

/**
 * Bottom strip shown when the service worker has a new build waiting.
 * Reload asks before losing unsaved work, then applies the update (the worker reloads the page).
 */
export function SwUpdateBanner() {
  const apply = useSyncExternalStore(subscribeUpdateWaiting, getUpdateWaiting, getUpdateWaiting);
  const [dismissed, setDismissed] = useState<(() => void) | null>(null);
  const t = useT();

  if (apply === null || dismissed === apply) return null;
  return (
    <div style={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 50 }}>
      <UpdateStrip
        info={{ version: 'Blue Design' }}
        onReload={() => {
          if (canReload((m) => window.confirm(m), t('Shell.Reload.Unsaved.Confirm'))) apply();
        }}
        onDismiss={() => setDismissed(apply)}
      />
    </div>
  );
}
