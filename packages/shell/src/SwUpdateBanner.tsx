import { useState, useSyncExternalStore } from 'react';
import { VERSION_URL } from './build-live';
import { useT } from './catalog';
import { UpdateStrip, useWaitingBuildInfo } from './Update';
import { canReload } from './unsaved-guard';
import { getUpdateWaiting, subscribeUpdateWaiting } from './update-store';

/**
 * Bottom strip shown when the service worker has a new build waiting.
 * It says what the new build is: when it was made and what is new, read from the deployed
 * version.json. Until that file answers (or if it never does) the strip still shows its title and
 * the Reload button. Reload asks before losing unsaved work, then applies the update (the worker
 * reloads the page).
 */
export function SwUpdateBanner() {
  const apply = useSyncExternalStore(subscribeUpdateWaiting, getUpdateWaiting, getUpdateWaiting);
  const [dismissed, setDismissed] = useState<(() => void) | null>(null);
  const t = useT();
  // The worker's cache holds the old build, so version.json is fetched with no-store and is the
  // deployed (new) one.
  const info = useWaitingBuildInfo(apply !== null, VERSION_URL);

  if (apply === null || dismissed === apply) return null;
  return (
    <div style={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 50 }}>
      <UpdateStrip
        info={info}
        onReload={() => {
          if (canReload((m) => window.confirm(m), t('Shell.Reload.Unsaved.Confirm'))) apply();
        }}
        onDismiss={() => setDismissed(apply)}
      />
    </div>
  );
}
