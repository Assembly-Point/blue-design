/**
 * ReconnectHost.tsx: mounts the reconnect dialog for the whole app and feeds it the live link state.
 *
 * Where it lives: packages/feedback. Mount it once in the app shell, next to the footer.
 *
 * What it gives you: <ReconnectHost healthUrl="/design/api/health" /> renders nothing until the
 * server has answered once, then opens ReconnectDialog after a few failed tries or when the browser
 * goes offline. On recovery the dialog closes and a success toast says so.
 *
 * Worth knowing: the gating lives in reconnect-monitor.ts, which is tested on its own. Here we
 * only subscribe to it, refresh the clock shown in the dialog while it is open, and listen to the
 * browser's online and offline events.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useFeedbackT, useLang } from './catalog';
import { ReconnectDialog } from './ReconnectDialog';
import { createReconnectMonitor, type ReconnectMonitor } from './reconnect-monitor';
import { toasts } from './toasts';

export interface ReconnectHostProps {
  /** A cheap endpoint that answers JSON when the server is up, e.g. /design/api/health. */
  healthUrl: string;
}

/** One probe: true only when the server answers with OK JSON (an SPA fallback page is HTML). */
export function makeProbe(
  url: string,
  f: typeof fetch = (input, init) => fetch(input, init),
): () => Promise<boolean> {
  return async () => {
    const res = await f(url, { cache: 'no-store' });
    if (!res.ok) return false;
    try {
      await res.json();
      return true;
    } catch {
      return false;
    }
  };
}

export function ReconnectHost({ healthUrl }: ReconnectHostProps) {
  const t = useFeedbackT();
  const lang = useLang();
  const recovered = useRef<() => void>(() => {});
  recovered.current = () =>
    toasts.show({ level: 'success', title: t('Feedback.Reconnect.Back.Title') });

  const [monitor] = useState<ReconnectMonitor>(() =>
    createReconnectMonitor({
      probe: makeProbe(healthUrl),
      now: () => Date.now(),
      setTimer: (fn, ms) => window.setTimeout(fn, ms),
      clearTimer: (h) => window.clearTimeout(h as number),
      onRecovered: () => recovered.current(),
    }),
  );
  const snap = useSyncExternalStore(monitor.subscribe, monitor.getState, monitor.getState);

  useEffect(() => {
    const stop = monitor.start();
    const off = () => monitor.markOffline();
    const on = () => monitor.markOnline();
    window.addEventListener('offline', off);
    window.addEventListener('online', on);
    return () => {
      stop();
      window.removeEventListener('offline', off);
      window.removeEventListener('online', on);
    };
  }, [monitor]);

  // The dialog shows "last activity" relative to now, so refresh the clock while it is open.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!snap.open) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, [snap.open]);

  return (
    <ReconnectDialog
      open={snap.open}
      onClose={() => monitor.dismiss()}
      onRetry={() => monitor.retryNow()}
      nextRetryMs={snap.nextRetryMs}
      lastActivityAt={snap.lastActivityAt}
      now={now}
      lang={lang}
    />
  );
}
