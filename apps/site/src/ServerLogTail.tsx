/**
 * ServerLogTail.tsx: the server log viewer shown under the console on /tests.
 * Fetches GET /design/api/logs/tail (the last request lines the Worker isolate kept) and lists them, newest last.
 * Auto-refresh is off by default; when on, it polls every 5 s. Loading, error and empty states each have their own line.
 * The lines hold time, method, path, status and duration only, so they are safe to show.
 */

import { createApiCall } from '@apds/core';
import { cn } from '@apds/ui';
import { RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSiteT } from './i18n';

const BASE = '/design/api';
const POLL_MS = 5000;
const call = createApiCall(BASE);

interface TailResponse {
  lines: string[];
}

export function ServerLogTail() {
  const t = useSiteT();
  const [lines, setLines] = useState<string[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [auto, setAuto] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await call<TailResponse>('/logs/tail?n=200', {
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      setLines(res.lines);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void load();
    if (!auto) return;
    const id = setInterval(() => void load(), POLL_MS);
    return () => clearInterval(id);
  }, [auto, load]);

  const buttonClass =
    'inline-flex min-h-11 items-center gap-1.5 rounded-md border border-line px-3 text-sm hover:bg-mute/10';

  return (
    <section className="flex flex-col gap-3" aria-labelledby="server-log-title">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="server-log-title" className="text-xl font-semibold">
          {t('Site.Tests.ServerLog.Title')}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={auto}
            onClick={() => setAuto((v) => !v)}
            className={cn(buttonClass, auto && 'bg-mute/10')}
          >
            {t('Site.Tests.ServerLog.Auto.Action')}
          </button>
          <button type="button" onClick={() => void load()} className={buttonClass}>
            <RefreshCw className="size-4" aria-hidden />
            {t('Site.Tests.ServerLog.Refresh.Action')}
          </button>
        </div>
      </header>
      {status === 'loading' && <p className="text-mute">{t('Site.Tests.ServerLog.Loading')}</p>}
      {status === 'error' && <p className="text-bad">{t('Site.Tests.ServerLog.Error')}</p>}
      {status === 'ready' && lines.length === 0 && (
        <p className="text-mute">{t('Site.Tests.ServerLog.Empty')}</p>
      )}
      {status === 'ready' && lines.length > 0 && (
        <ol className="m-0 flex max-h-96 list-none flex-col overflow-auto rounded-md border border-line bg-panel p-0 font-mono text-sm">
          {lines.map((line, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: log lines have no ids and the list is replaced wholesale
            <li key={i} className="border-b border-line px-3 py-1.5 break-all last:border-b-0">
              {line}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
