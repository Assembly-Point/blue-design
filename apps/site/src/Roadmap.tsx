/**
 * Roadmap.tsx: the public /roadmap page, what is done, in progress, next and later for APDS.
 *
 * Where it lives: apps/site/src, the /roadmap route. The data comes from site/roadmap.json through data.ts.
 * Problem: visitors and teammates ask "is X coming?" constantly. One honest, always-current list
 * answers it, grouped by status.
 * What it does: loads the roadmap with useRoadmap, groups the items into doing, next, later and
 * done, and shows a retry when the load fails. Each item can take a vote (RoadmapVotes).
 * Gotcha: a failed load shows an error with a retry button, never an empty list that looks like
 * nothing is planned.
 */
import { Button } from '@apds/ui';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useRoadmap } from './data';
import { useSiteT } from './i18n';
import { STATUS_COLOR } from './pages';
import { filterRoadmapItems, RoadmapFilter, readRoadmapFilter } from './RoadmapFilter';
import { RoadmapVotes } from './RoadmapVotes';
import { SystemsProgress } from './SystemsPage';

export function Roadmap() {
  const { data, isPending, isError, refetch, isFetching } = useRoadmap();
  const [filter, setFilter] = useState(() => readRoadmapFilter(window.location.search));
  const t = useSiteT();
  const LABELS = {
    doing: t('Site.Roadmap.Status.Doing'),
    next: t('Site.Roadmap.Status.Next'),
    later: t('Site.Roadmap.Status.Later'),
    done: t('Site.Roadmap.Status.Done'),
  } as const;
  const FILTER_LABELS = {
    all: t('Site.Roadmap.Status.All'),
    doing: LABELS.doing,
    next: LABELS.next,
    later: LABELS.later,
    done: LABELS.done,
  } as const;
  const items = data ? filterRoadmapItems(data.items, filter) : [];
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">
        {t('Site.Page.Roadmap.Title')}
      </h1>
      <p className="m-0 mb-7 text-[1.0625rem] text-mute">
        {data
          ? t('Site.Roadmap.Updated', { date: data.updated })
          : isError
            ? t('Site.Roadmap.Error')
            : t('Site.Roadmap.Loading')}
      </p>
      {isPending && <p className="text-mute">Loading</p>}
      {isError && !data && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg border border-bad/40 bg-bad/10 px-3 py-3 text-sm"
        >
          <AlertTriangle className="size-4 text-bad" aria-hidden />
          The roadmap did not load.
          <Button
            icon={<RefreshCw className="size-4" />}
            loading={isFetching}
            onClick={() => void refetch()}
          >
            Try again
          </Button>
        </div>
      )}
      {data && <RoadmapFilter value={filter} onChange={setFilter} labels={FILTER_LABELS} />}
      {data && items.length === 0 && <p className="text-mute">{t('Site.Roadmap.Filter.Empty')}</p>}
      {data && items.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] items-start gap-3.5">
          {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((s) => (
            <section key={s}>
              <h2 className={`mt-0 mb-2.5 text-xl font-semibold ${STATUS_COLOR[s]}`}>
                {LABELS[s]}
              </h2>
              {items
                .filter((i) => i.s === s)
                .map((i) => (
                  <div
                    key={i.t}
                    className="mb-2 rounded-lg border border-line bg-panel px-3 py-2.5 text-sm"
                  >
                    {i.t}
                    {i.src && <span className="mt-0.5 block text-xs text-mute">{i.src}</span>}
                  </div>
                ))}
            </section>
          ))}
        </div>
      )}
      <h2 className="mt-10 mb-3 text-2xl font-semibold">Progress</h2>
      <SystemsProgress />
      <RoadmapVotes />
    </>
  );
}
