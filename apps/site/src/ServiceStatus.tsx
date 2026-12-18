/**
 * ServiceStatus.tsx: the list of third-party services Blue Design depends on, each with its live state.
 *
 * Where it lives: apps/site/src, shown on the Status page.
 * Problem: when a Google, Cloudflare or GitHub service is down, the cause is outside Blue Design. Visitors
 * should see that at once, with a link to the provider's own status page.
 * What it does: reads the service states the Worker reports (useServiceStatus) and shows a coloured
 * dot with a label for ok, warn, down or unknown. An unknown state is grey, never green.
 * Gotcha: the colours and labels map one-to-one from ServiceState in systemApi.ts. Add a state there first.
 */
import { cn, SkeletonList } from '@blue-design/ui';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { useSiteT } from './i18n';
import { type ServiceState, useServiceStatus } from './systemApi';

const DOT: Record<ServiceState, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  down: 'bg-bad',
  unknown: 'bg-mute',
};

const STATE_KEY = {
  ok: 'Site.Services.State.Ok',
  warn: 'Site.Services.State.Warn',
  down: 'Site.Services.State.Down',
  unknown: 'Site.Services.State.Unknown',
} as const;

/** Third-party services (Google, Cloudflare, GitHub) as the worker reports them. */
export function ServiceStatus() {
  const t = useSiteT();
  const { data, isPending, isError } = useServiceStatus();
  const rows = data?.services.filter((s) => s.group === 'external') ?? [];

  return (
    <section aria-labelledby="services-title" className="mt-10">
      <h2 id="services-title" className="mt-0 mb-2.5 text-xl font-semibold">
        {t('Site.Services.Title')}
      </h2>
      {isPending && <SkeletonList rows={4} label={t('Site.Services.Loading')} />}
      {isError && (
        <p role="alert" className="flex items-center gap-2 text-sm text-bad">
          <AlertTriangle className="size-4" aria-hidden />
          {t('Site.Services.Error')}
        </p>
      )}
      {rows.map((s) => (
        <div
          key={s.id}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-3"
        >
          <span className={cn('size-2.5 shrink-0 rounded-full', DOT[s.state])} aria-hidden />
          <span className="font-medium">{s.name}</span>
          {s.page && (
            <a
              href={s.page}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t('Site.Services.Open.Label')}: ${s.name}`}
              className="inline-flex items-center text-mute"
            >
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
          <span className="ml-auto flex flex-wrap items-center justify-end gap-x-3 text-sm text-mute">
            {s.uptime24h !== null && (
              <span>
                {t('Site.Services.Uptime.Label')} {s.uptime24h.toFixed(1)} %
              </span>
            )}
            <strong className="font-semibold">{t(STATE_KEY[s.state])}</strong>
          </span>
        </div>
      ))}
    </section>
  );
}
