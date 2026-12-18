/**
 * Status.tsx: the public /status page, showing whether the site and the services it uses are up.
 *
 * Where it lives: apps/site/src, the /status route.
 * Problem: when something breaks, people need to see at once whether it is Blue Design or a third party
 * (Google, Cloudflare, GitHub), without asking in a chat.
 * What it does: shows a row for the site (health and version, from data.ts) and then the
 * third-party services as the Worker reports them (ServiceStatus).
 * Gotcha: a row that is still loading is shown as pending, not as ok. The page never claims
 * something is healthy before it has checked.
 */
import { cn } from '@blue-design/ui';
import { usePagesT } from './catalog.pages';
import { useHealth, useVersion } from './data';
import { IncidentHistory } from './IncidentHistory';
import { useSiteT } from './i18n';
import { ServiceStatus } from './ServiceStatus';

function Row({
  ok,
  pending,
  name,
  note,
}: {
  ok?: boolean;
  pending?: boolean;
  name: string;
  note?: string;
}) {
  const t = usePagesT();
  const site = useSiteT();
  const word = pending
    ? t('Site.Status.Checking.State')
    : ok
      ? t('Site.Status.Working.State')
      : site('Site.Services.State.Down');
  return (
    <div className="flex items-center gap-2.5 border-b border-line py-3">
      <span
        className={cn('size-2.5 rounded-full', pending ? 'bg-mute' : ok ? 'bg-ok' : 'bg-bad')}
        aria-hidden
      />
      {name}
      <span className="ml-auto flex flex-wrap items-center justify-end gap-x-3 text-sm text-mute">
        {note}
        <strong
          className={cn('font-semibold', pending ? 'text-mute' : ok ? 'text-ok' : 'text-bad')}
        >
          {word}
        </strong>
      </span>
    </div>
  );
}

export function Status() {
  const t = usePagesT();
  const site = useSiteT();
  const health = useHealth();
  const version = useVersion();
  const h = health.data;
  const v = version.data;
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">
        {site('Site.Page.Status.Title')}
      </h1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">{t('Site.Status.Description')}</p>
      <Row
        ok={!!v}
        pending={version.isPending}
        name="alderoberge.com/design"
        note={
          v
            ? t('Site.Status.Build.Description', {
                sha: v.sha,
                date: v.built.replace('T', ' ').slice(0, 16),
              })
            : undefined
        }
      />
      <Row
        ok={h?.ok}
        pending={health.isPending}
        name={t('Site.Status.Api.Label')}
        note="/design/api/health"
      />
      <Row ok={h?.db} pending={health.isPending} name={t('Site.Status.Database.Label')} />
      <Row ok={h?.kv} pending={health.isPending} name={t('Site.Status.Cache.Label')} />
      <ServiceStatus />
      <IncidentHistory />
    </>
  );
}
