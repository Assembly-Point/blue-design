/**
 * CiPill.tsx: a small status pill that shows the latest build or CI run of the app.
 *
 * Context: Blue Design apps are deployed by GitHub Actions. The pill sits in the app chrome (usually near
 * the version) so a developer or the owner can see at a glance whether the newest build is queued,
 * running, done or failed, and roughly how long is left.
 * What it implements: useCiRun polls the app's CI fetcher every 10 seconds, but only while a run is
 * queued or running; when idle it checks once and rests. CiPill renders the status icon, a progress
 * bar and an estimated time left, using the math in ci-progress.ts.
 * Gotcha: the fetcher is injected, so the pill makes no network call on its own and stays testable.
 */
import { CheckCircle2, CircleDashed, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { type MsgKey, useT } from './catalog';
import {
  type CiFetcher,
  type CiRun,
  ciEtaSeconds,
  ciProgress,
  formatEta,
  isActive,
} from './ci-progress';
import { canReload } from './unsaved-guard';
import './shell.css';

/** Polls `fetcher` every `everyMs` only while a run is queued or running (idle: one check, then rests). */
export function useCiRun(fetcher: CiFetcher, everyMs = 10_000) {
  const [state, setState] = useState<{ run: CiRun | null; past: number[] }>({
    run: null,
    past: [],
  });
  const [, setTick] = useState(0); // re-render each second so the bar and ETA move
  const [_nonce, setNonce] = useState(0); // bumped by refresh() to fetch right away
  const active = isActive(state.run);
  useEffect(() => {
    let stop = false;
    const go = async () => {
      try {
        const r = await fetcher();
        if (!stop) setState({ run: r.run, past: r.pastDurationsMs });
      } catch {
        // keep the last known state
      }
    };
    void go();
    if (!active)
      return () => {
        stop = true;
      };
    const id = setInterval(go, everyMs);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [fetcher, everyMs, active]);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  const refresh = () => setNonce((n) => n + 1);
  return { ...state, now: Date.now(), refresh };
}

const LABEL: Record<CiRun['status'], MsgKey> = {
  queued: 'Shell.Ci.Status.Queued',
  running: 'Shell.Ci.Status.Running',
  done: 'Shell.Ci.Status.Done',
  failed: 'Shell.Ci.Status.Failed',
};

export function CiPill({ fetcher, everyMs }: { fetcher: CiFetcher; everyMs?: number }) {
  const t = useT();
  const { run, past, now, refresh } = useCiRun(fetcher, everyMs);
  const [sawActive, setSawActive] = useState(false);
  useEffect(() => {
    if (isActive(run)) setSawActive(true);
  }, [run]);
  if (!run) return null;
  // a build that was running in this page and is now done is live: offer a reload
  const live = run.status === 'done' && sawActive;
  const p = ciProgress(run, past, now);
  const eta = formatEta(ciEtaSeconds(run, past, now));
  const tone = run.status === 'done' ? 'ok' : run.status === 'failed' ? 'bad' : undefined;
  const icon =
    run.status === 'done' ? (
      <CheckCircle2 size={14} />
    ) : run.status === 'failed' ? (
      <XCircle size={14} />
    ) : run.status === 'queued' ? (
      <CircleDashed size={14} />
    ) : (
      <Loader2 size={14} className="motion-safe:animate-spin" />
    );
  return (
    <span
      className="aps aps-pill"
      data-tone={tone}
      role="status"
      aria-label={`${t(LABEL[run.status])} ${eta}`}
    >
      {icon}
      {t(LABEL[run.status])}
      {eta && <span className="aps-mute">{eta}</span>}
      {run.status !== 'done' && run.status !== 'failed' && (
        <i style={{ width: `${Math.round(p * 100)}%` }} />
      )}
      {live && (
        <button
          type="button"
          className="aps-ghost"
          onClick={() => {
            if (canReload((m) => window.confirm(m), t('Shell.Reload.Unsaved.Confirm')))
              location.reload();
          }}
          aria-label={t('Shell.Ci.Live.Refresh')}
          title={t('Shell.Ci.Live.Refresh')}
        >
          <RefreshCw size={14} aria-hidden />
        </button>
      )}
      <button
        type="button"
        className="aps-ghost"
        onClick={refresh}
        aria-label={t('Shell.Ci.Refresh.Label')}
        title={t('Shell.Ci.Refresh.Label')}
      >
        <RefreshCw size={14} aria-hidden />
      </button>
    </span>
  );
}
