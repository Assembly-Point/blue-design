/**
 * IncidentHistory.tsx: the list of this season's incidents on the farm, with their times.
 *
 * Where it lives: apps/site/src, shown under the equipment and services on the Status page.
 * Problem: a status list shows only the state right now. People also need to know what broke last, how long it
 * lasted and what caused it ("starlings breached the north nets").
 * What it does: lists the incidents of farm/opsData.ts newest first, with the start and end time in the reader's
 * locale, the length in minutes and the state in words next to the coloured dot.
 * Gotcha: an empty list shows a sentence, never a blank area. Times are shown in the user's time zone.
 */
import { cn } from '@blue-design/ui';
import { useFarmOpsT } from './farm/catalog.farmOps';
import { L } from './farm/domain';
import { incidentMinutes, incidentsNewestFirst } from './farm/opsData';
import { useSiteT } from './i18n';
import { useLang } from './useLang';

export function IncidentHistory() {
  const t = useFarmOpsT();
  const site = useSiteT();
  const lang = useLang();
  const fmt = (ts: number) =>
    new Date(ts).toLocaleString(lang === 'fr' ? 'fr-CA' : 'en-CA', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  const rows = incidentsNewestFirst();

  return (
    <section aria-labelledby="incidents-title" className="mt-10">
      <h2 id="incidents-title" className="mt-0 mb-2.5 text-xl font-semibold">
        {t('Site.FarmOps.Incidents.Title')}
      </h2>
      {rows.length === 0 ? (
        <p className="text-mute">{t('Site.FarmOps.Incidents.Empty')}</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {rows.map((r) => (
            <li
              key={r.id}
              className="flex flex-wrap items-start gap-x-3 gap-y-1 border-b border-line py-3"
            >
              <span
                className={cn(
                  'mt-1.5 size-2.5 shrink-0 rounded-full',
                  r.state === 'down' ? 'bg-bad' : 'bg-warn',
                )}
                aria-hidden
              />
              <span className="min-w-0 flex-1 basis-60">
                <span className="block font-medium">{L(r.where, lang)}</span>
                <span className="block text-sm text-mute">{L(r.title, lang)}</span>
              </span>
              <span className="ml-5 text-sm text-mute sm:ml-auto sm:text-right">
                {t('Site.FarmOps.Incidents.From', { from: fmt(r.start), to: fmt(r.end) })},{' '}
                {t('Site.FarmOps.Incidents.Duration.Label', { minutes: incidentMinutes(r) })}
              </span>
              <strong
                className={cn(
                  'text-sm font-semibold',
                  r.state === 'down' ? 'text-bad' : 'text-warn',
                )}
              >
                {site(r.state === 'down' ? 'Site.Services.State.Down' : 'Site.Services.State.Warn')}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
