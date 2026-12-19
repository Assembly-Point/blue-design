/**
 * Status.tsx: the public /status page, showing whether the farm's equipment and the Bleuet software are up.
 *
 * Where it lives: apps/site/src, the /status route.
 * Problem: when something breaks, people need to see at once whether it is a pump, the oven or the software,
 * and whether the cause is Blue Design or a third party (Google, Cloudflare, GitHub), without asking in a chat.
 * What it does: shows the software rows first (the site with its version, then the API, database and cache as
 * the Worker reports them), then the farm equipment (EquipmentStatus), then the third-party services and the
 * incidents of the season.
 * Gotcha: a software row that is still loading is shown as pending, not as ok. The page never claims
 * something is healthy before it has checked. The equipment is a sample (farm/opsData.ts).
 */
import { cn } from '@blue-design/ui';
import { usePagesT } from './catalog.pages';
import { useHealth, useVersion } from './data';
import { useFarmOpsT } from './farm/catalog.farmOps';
import { EquipmentStatus } from './farm/EquipmentStatus';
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
  // A result that never arrived (ok undefined) is unknown, not down.
  const unknown = !pending && ok === undefined;
  const word = pending
    ? t('Site.Status.Checking.State')
    : unknown
      ? site('Site.Services.State.Unknown')
      : ok
        ? t('Site.Status.Working.State')
        : site('Site.Services.State.Down');
  return (
    <div className="flex items-center gap-2.5 border-b border-line py-3">
      <span
        className={cn(
          'size-2.5 rounded-full',
          pending || unknown ? 'bg-mute' : ok ? 'bg-ok' : 'bg-bad',
        )}
        aria-hidden
      />
      {name}
      <span className="ml-auto flex flex-wrap items-center justify-end gap-x-3 text-sm text-mute">
        {note}
        <strong
          className={cn(
            'font-semibold',
            pending || unknown ? 'text-mute' : ok ? 'text-ok' : 'text-bad',
          )}
        >
          {word}
        </strong>
      </span>
    </div>
  );
}

export function Status() {
  const t = usePagesT();
  const farm = useFarmOpsT();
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
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">
        {farm('Site.FarmOps.Status.Description')}
      </p>
      <h2 className="mt-0 mb-1 text-xl font-semibold">{farm('Site.FarmOps.Software.Title')}</h2>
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
      <EquipmentStatus />
      <ServiceStatus />
      <IncidentHistory />
    </>
  );
}
