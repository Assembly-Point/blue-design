/**
 * IncidentHistory.tsx: the list of recent outages of the services Blue Design depends on, with their times.
 *
 * Where it lives: apps/site/src, shown under the services list on the Status page.
 * Problem: a service list shows only the state right now. Visitors also need to know when things broke last.
 * What it does: reads the incidents the Worker derives from its 5-minute samples (48 h window), flattens
 * them across services and lists the newest first, with the start and end time in the reader's locale.
 * Gotcha: an empty list shows a sentence, never a blank area. Times are shown in the user's time zone.
 */
import { cn } from '@blue-design/ui';
import { useSiteT } from './i18n';
import { useServiceStatus } from './systemApi';
import { useLang } from './useLang';

export function IncidentHistory() {
  const t = useSiteT();
  const lang = useLang();
  const { data } = useServiceStatus();
  const fmt = (ts: number) =>
    new Date(ts).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  const rows = (data?.services ?? [])
    .flatMap((s) => (s.incidents ?? []).map((i) => ({ ...i, id: s.id, name: s.name })))
    .sort((a, b) => b.start - a.start);

  return (
    <section aria-labelledby="incidents-title" className="mt-10">
      <h2 id="incidents-title" className="mt-0 mb-2.5 text-xl font-semibold">
        {t('Site.Incidents.Title')}
      </h2>
      {rows.length === 0 ? (
        <p className="text-mute">{t('Site.Incidents.Empty')}</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {rows.map((r) => (
            <li
              key={`${r.id}-${r.start}`}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-3"
            >
              <span
                className={cn(
                  'size-2.5 shrink-0 rounded-full',
                  r.state === 'down' ? 'bg-bad' : 'bg-warn',
                )}
                aria-hidden
              />
              <span className="font-medium">{r.name}</span>
              <span className="ml-auto text-sm text-mute">
                {t('Site.Incidents.From', { from: fmt(r.start), to: fmt(r.end) })}
              </span>
              <strong
                className={cn(
                  'text-sm font-semibold',
                  r.state === 'down' ? 'text-bad' : 'text-warn',
                )}
              >
                {t(r.state === 'down' ? 'Site.Services.State.Down' : 'Site.Services.State.Warn')}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
