/**
 * PieKitchen.tsx: the bakery side of the farm: oven queue, packing line, failed bakes, camera folder, pie cards.
 *
 * Where it lives: apps/site/src/demo, composed by DataDemo.
 * Problem: Queue, JobQueue, TriageList, WatchedFolder and CardGrid are work components. They only make sense
 * when they act on each other, so they share state here.
 * What it does: sending a failed bake back to the oven adds it to the oven queue; discarding removes it.
 * Titles are looked up by id at render time, so switching language relabels items already in the queue.
 */
import {
  CardGrid,
  type Column,
  JobQueue,
  Queue,
  type QueueItem,
  TriageList,
  WatchedFolder,
} from '@blue-design/data';
import { useLocale } from '@blue-design/i18n';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { L, type Lang } from '../farm/domain';
import { Ds } from '../farm/xray';
import { useDemosT } from './catalog.demos';
import { FarmSection } from './FarmSection';
import { decimal, money } from './pieFormat';
import {
  BAKE_LOG,
  type BakeEntry,
  type BakeResult,
  failedBakes,
  OVEN_QUEUE,
  type OvenJob,
  PACK_LINE,
  type PieRow,
  pieName,
  pieRows,
  rebakeJob,
} from './pieModel';

const base = import.meta.env.BASE_URL;

const RESULT_KEY = {
  ok: 'Demo.Data.Result.Ok',
  soggy: 'Demo.Data.Result.Soggy',
  boil: 'Demo.Data.Result.Boil',
  burnt: 'Demo.Data.Result.Burnt',
} as const;

const toItems = (jobs: readonly OvenJob[]): QueueItem[] =>
  jobs.map(({ id, status, progress }) => ({ id, title: '', status, progress }));

/** Items keep their status in state; the title is re-read from the job list so a language switch relabels them. */
const withTitles = (items: QueueItem[], jobs: readonly OvenJob[], lang: Lang): QueueItem[] =>
  items.map((i) => ({
    ...i,
    title: L(jobs.find((j) => j.id === i.id)?.title ?? { fr: i.id, en: i.id }, lang),
  }));

function OvenSection({
  lang,
  extra,
  items,
  setItems,
}: {
  lang: Lang;
  extra: OvenJob[];
  items: QueueItem[];
  setItems: (items: QueueItem[]) => void;
}) {
  const t = useDemosT();
  const jobs = useMemo(() => [...OVEN_QUEUE, ...extra], [extra]);
  const shown = withTitles(items, jobs, lang);
  return (
    <FarmSection id="oven" title={t('Demo.Data.Oven.Title')}>
      <Ds name="Queue">
        <Queue
          items={shown}
          onChange={setItems}
          onRetry={(id) =>
            setItems(items.map((i) => (i.id === id ? { ...i, status: 'waiting' as const } : i)))
          }
        />
      </Ds>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium text-fg">{t('Demo.Data.Oven.Empty.Title')}</h3>
          <Ds name="Queue">
            <Queue items={[]} onChange={() => undefined} />
          </Ds>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium text-fg">{t('Demo.Data.Oven.Loading.Title')}</h3>
          <Ds name="Queue">
            <Queue items={[]} onChange={() => undefined} state="loading" />
          </Ds>
        </div>
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-medium text-fg">{t('Demo.Data.Oven.Error.Title')}</h3>
          <Ds name="Queue">
            <Queue items={[]} onChange={() => undefined} state="error" />
          </Ds>
        </div>
      </div>
    </FarmSection>
  );
}

function PackSection({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const [items, setItems] = useState<QueueItem[]>(() => toItems(PACK_LINE));
  const [paused, setPaused] = useState(false);
  return (
    <FarmSection id="packing" title={t('Demo.Data.Pack.Title')}>
      <Ds name="JobQueue">
        <JobQueue
          items={withTitles(items, PACK_LINE, lang)}
          onChange={setItems}
          paused={paused}
          onPause={() => setPaused(true)}
          onResume={() => setPaused(false)}
          onStop={() => {
            setPaused(true);
            setItems((list) =>
              list.map((job) => (job.status === 'running' ? { ...job, status: 'failed' } : job)),
            );
          }}
          onRetry={(id) =>
            setItems((list) =>
              list.map((job) => (job.id === id ? { ...job, status: 'waiting' } : job)),
            )
          }
          rate={3.5}
        />
      </Ds>
    </FarmSection>
  );
}

function TriageSection({
  lang,
  onRebake,
}: {
  lang: Lang;
  onRebake: (entries: BakeEntry[]) => void;
}) {
  const t = useDemosT();
  const [gone, setGone] = useState<string[]>([]);
  const rows = failedBakes(BAKE_LOG).filter((e) => !gone.includes(e.id));
  const drop = (list: BakeEntry[]) => setGone((prev) => [...prev, ...list.map((e) => e.id)]);
  const rebake = (list: BakeEntry[]) => {
    onRebake(list);
    drop(list);
  };
  return (
    <FarmSection id="triage" title={t('Demo.Data.Triage.Title')}>
      <Ds name="TriageList">
        <TriageList<BakeEntry>
          id="bleuet-triage"
          rows={rows}
          rowId={(e) => e.id}
          groupOf={(e) => e.result}
          groupLabel={(k) => t(RESULT_KEY[k as BakeResult])}
          title={(e) => pieName(e.pieId, lang)}
          meta={(e) => t('Demo.Data.Triage.Meta', { batch: e.batch, count: e.count, date: e.date })}
          emptyText={t('Demo.Data.Triage.Empty')}
          bulkActions={[
            {
              id: 'rebake',
              label: t('Demo.Data.Triage.Retry.Action'),
              icon: <RotateCcw className="size-4" aria-hidden />,
              onRun: rebake,
            },
            {
              id: 'discard',
              label: t('Demo.Data.Triage.Discard.Action'),
              icon: <Trash2 className="size-4" aria-hidden />,
              onRun: drop,
            },
          ]}
          groupAction={{
            id: 'rebake-group',
            label: t('Demo.Data.Triage.RetryGroup.Action'),
            icon: <RotateCcw className="size-4" aria-hidden />,
            onRun: rebake,
          }}
        />
      </Ds>
    </FarmSection>
  );
}

const CAMERA_FOLDER = 'D:\\Ferme\\Camera-four\\2026-07-24';

/** The folder the oven camera and the scale drop their photos in. Scan now runs a simulated scan. */
function CameraFolder() {
  const t = useDemosT();
  const [path, setPath] = useState(CAMERA_FOLDER);
  const [minutes, setMinutes] = useState(15);
  const [active, setActive] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState<string | undefined>('2026-07-24 09:14');
  const [found, setFound] = useState<number | undefined>(12);
  const scan = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setLastScan('2026-07-24 09:30');
      setFound(3);
    }, 4000);
  };
  return (
    <FarmSection id="camera" title={t('Demo.Data.Folder.Title')}>
      <Ds name="WatchedFolder">
        <WatchedFolder
          path={path}
          onBrowse={() => setPath(CAMERA_FOLDER)}
          intervalMinutes={minutes}
          onIntervalChange={setMinutes}
          active={active}
          onToggleActive={setActive}
          onScanNow={scan}
          lastScan={lastScan}
          lastResult={found === undefined ? undefined : t('Demo.Data.Folder.Found', { n: found })}
          scanning={scanning}
          progress={scanning ? '12 / 48' : undefined}
        />
      </Ds>
    </FarmSection>
  );
}

function PieCards({ lang }: { lang: Lang }) {
  const t = useDemosT();
  const rows = useMemo(() => pieRows(lang), [lang]);
  const columns = useMemo<Column<PieRow>[]>(
    () => [
      { id: 'name', header: t('Demo.Data.Cards.Col.Name'), accessor: (r) => r.name },
      {
        id: 'price',
        header: t('Demo.Data.Cards.Col.Price'),
        accessor: (r) => r.price,
        render: (r) => money(r.price, lang),
      },
      {
        id: 'minutes',
        header: t('Demo.Data.Cards.Col.Minutes'),
        accessor: (r) => r.minutes,
        render: (r) => t('Demo.Data.Cards.Minutes', { n: r.minutes }),
      },
      {
        id: 'rating',
        header: t('Demo.Data.Cards.Col.Rating'),
        accessor: (r) => r.rating,
        render: (r) => decimal(r.rating, lang),
      },
    ],
    [t, lang],
  );
  return (
    <FarmSection id="pies" title={t('Demo.Data.Cards.Title')}>
      <Ds name="CardGrid">
        <CardGrid
          id="bleuet-cards"
          rows={rows}
          columns={columns}
          rowId={(r) => r.id}
          urlSync={false}
          selectable
          media={(r) => (
            <img
              src={`${base}farm/pie-${r.id}.svg`}
              alt=""
              loading="lazy"
              className="size-full object-cover"
            />
          )}
          badge={(r) => t('Demo.Data.Cards.Minutes', { n: r.minutes })}
          status={(r) =>
            r.rating >= 4.8
              ? { tone: 'ok', label: t('Demo.Data.Cards.Status.Top') }
              : { tone: 'acc', label: t('Demo.Data.Cards.Status.Good') }
          }
        />
      </Ds>
    </FarmSection>
  );
}

/** Oven queue, packing line, failed bakes, camera folder and pie cards. */
export function PieKitchen() {
  const { locale } = useLocale();
  const lang: Lang = locale === 'en' ? 'en' : 'fr';
  const [oven, setOven] = useState<QueueItem[]>(() => toItems(OVEN_QUEUE));
  const [extra, setExtra] = useState<OvenJob[]>([]);
  const rebake = (entries: BakeEntry[]) => {
    const jobs = entries.map(rebakeJob);
    setExtra((prev) => [...prev, ...jobs]);
    setOven((prev) => [...prev, ...toItems(jobs)]);
  };
  return (
    <>
      <OvenSection lang={lang} extra={extra} items={oven} setItems={setOven} />
      <PackSection lang={lang} />
      <TriageSection lang={lang} onRebake={rebake} />
      <CameraFolder />
      <PieCards lang={lang} />
    </>
  );
}
