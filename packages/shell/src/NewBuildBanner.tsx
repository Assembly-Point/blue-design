import { useEffect, useState } from 'react';
import { fetchBuildSha, isNewBuild, VERSION_URL } from './build-live';
import { useT } from './catalog';
import { UpdateStrip, useWaitingBuildInfo } from './Update';
import { canReload } from './unsaved-guard';

/**
 * Bottom strip that appears when the deployed build changes while the page is open.
 * The first answer is the baseline (the build this page runs). Polls every 5 min, pauses while hidden.
 * Reload is the person's choice: nothing reloads by itself.
 */
export function NewBuildBanner({
  url = VERSION_URL,
  everyMs = 5 * 60_000,
}: {
  url?: string;
  everyMs?: number;
}) {
  const [baseline, setBaseline] = useState<string | null>(null);
  const [latest, setLatest] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);
  const t = useT();

  useEffect(() => {
    let stop = false;
    const check = async () => {
      if (document.hidden) return;
      const sha = await fetchBuildSha(url);
      if (stop || sha === null) return;
      setBaseline((b) => b ?? sha);
      setLatest(sha);
    };
    void check();
    const id = setInterval(check, everyMs);
    const vis = () => !document.hidden && void check();
    document.addEventListener('visibilitychange', vis);
    return () => {
      stop = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', vis);
    };
  }, [url, everyMs]);

  const isNew = latest !== null && isNewBuild(baseline, latest);
  // The strip says how long ago the new build was made and what is new, so it needs the full file.
  const details = useWaitingBuildInfo(isNew, url);

  if (latest === null || !isNew || dismissed === latest) return null;
  return (
    <div style={{ position: 'fixed', insetInline: 0, bottom: 0, zIndex: 50 }}>
      <UpdateStrip
        info={{ ...details, version: details.version || latest }}
        onReload={() => {
          if (canReload((m) => window.confirm(m), t('Shell.Reload.Unsaved.Confirm')))
            location.reload();
        }}
        onDismiss={() => setDismissed(latest)}
      />
    </div>
  );
}
