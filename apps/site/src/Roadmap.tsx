/**
 * Roadmap.tsx: the public /roadmap page, what is done, in progress, next and later for Blue Design.
 *
 * Where it lives: apps/site/src, the /roadmap route. The data comes from site/roadmap.json through data.ts.
 * Problem: visitors and teammates ask "is X coming?" constantly. One honest, always-current list
 * answers it, grouped by status.
 * What it does: loads the roadmap with useRoadmap, groups the items into doing, next, later and
 * done, and shows a retry when the load fails. Each item can take a vote (RoadmapVotes).
 * Gotcha: a failed load shows an error with a retry button, never an empty list that looks like
 * nothing is planned.
 */
import { Button, SkeletonList } from '@blue-design/ui';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { usePagesT } from './catalog.pages';
import { useProjectT } from './catalog.project';
import { roadmapTitle, useRoadmap } from './data';
import { Ds } from './farm/xray';
import { useSiteT } from './i18n';
import { STATUS_COLOR } from './pages';
import { filterRoadmapItems, RoadmapFilter, readRoadmapFilter } from './RoadmapFilter';
import { RoadmapVotes } from './RoadmapVotes';
import { SystemsProgress } from './SystemsPage';
import { useLang } from './useLang';

// The four columns read as an orchard calendar: growing, to plant, next season, harvested.
const LABELS = {
  doing: 'Site.Farm.Roadmap.Doing.Title',
  next: 'Site.Farm.Roadmap.Next.Title',
  later: 'Site.Farm.Roadmap.Later.Title',
  done: 'Site.Farm.Roadmap.Done.Title',
} as const;

export function Roadmap() {
  const lang = useLang();
  const t = usePagesT();
  const farm = useProjectT();
  const site = useSiteT();
  const { data, isPending, isError, refetch, isFetching } = useRoadmap();
  const [filter, setFilter] = useState(() => readRoadmapFilter(window.location.search));
  const filterLabels = {
    all: t('Site.Roadmap.Filter.All.Label'),
    doing: farm(LABELS.doing),
    next: farm(LABELS.next),
    later: farm(LABELS.later),
    done: farm(LABELS.done),
  };
  const items = data ? filterRoadmapItems(data.items, filter) : [];
  return (
    <>
      <h1 className="m-0 mb-1.5 text-4xl font-bold tracking-tight">
        {site('Site.Page.Roadmap.Title')}
      </h1>
      <p className="m-0 mb-2 max-w-[48rem] text-[1.0625rem] text-mute">
        {farm('Site.Farm.Roadmap.Lead')}
      </p>
      <p className="m-0 mb-7 text-sm text-mute">
        {data
          ? t('Site.Roadmap.Updated.Description', { date: data.updated })
          : isError
            ? t('Site.Roadmap.Load.Error')
            : site('Site.State.Loading')}
      </p>
      {isPending && <SkeletonList rows={5} label={site('Site.State.Loading')} />}
      {isError && !data && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-lg border border-bad/40 bg-bad/10 px-3 py-3 text-sm"
        >
          <AlertTriangle className="size-4 text-bad" aria-hidden />
          {t('Site.Roadmap.Load.Error')}
          <Button
            icon={<RefreshCw className="size-4" />}
            loading={isFetching}
            onClick={() => void refetch()}
          >
            {site('Site.Tests.Retry.Action')}
          </Button>
        </div>
      )}
      {data && <RoadmapFilter value={filter} onChange={setFilter} labels={filterLabels} />}
      {data && items.length === 0 && (
        <p className="text-mute">{site('Site.Roadmap.Filter.Empty')}</p>
      )}
      {data && items.length > 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] items-start gap-3.5">
          {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((s) => (
            <section key={s}>
              <h2 className={`mt-0 mb-2.5 text-xl font-semibold ${STATUS_COLOR[s]}`}>
                {farm(LABELS[s])}
              </h2>
              {items
                .filter((i) => i.s === s)
                .map((i) => (
                  <div
                    key={i.t}
                    className="mb-2 rounded-lg border border-line bg-panel px-3 py-2.5 text-sm"
                  >
                    {roadmapTitle(i, lang)}
                    {i.src && <span className="mt-0.5 block text-xs text-mute">{i.src}</span>}
                  </div>
                ))}
            </section>
          ))}
        </div>
      )}
      <h2 className="mt-10 mb-3 text-2xl font-semibold">
        {farm('Site.Farm.Roadmap.Progress.Title')}
      </h2>
      <Ds name="Progress">
        <SystemsProgress />
      </Ds>
      <RoadmapVotes />
    </>
  );
}
