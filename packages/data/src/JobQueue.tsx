/**
 * JobQueue.tsx: the job panel of a batch that runs in the background (imports, exports, analysis).
 *
 * Context: an app that runs a batch needs one place that says what is happening: is it running
 * or paused, how many jobs have succeeded, failed or still wait, how far along it is, and buttons
 * to pause, resume or stop. Queue.tsx already lists the jobs in order; this panel wraps it.
 * What it implements: a status line (paused, running, waiting or finished), four stat tiles
 * (waiting, running, succeeded, failed), a progress bar with the whole percent of ended jobs and
 * the rate when the app gives one, a Pause or Resume toggle and a Stop button, both with icons,
 * then the Queue list with a retry button on every failed job.
 * Gotcha: the panel never runs or stops work itself. Pause, resume, stop and retry are callbacks
 * the app answers, and the numbers come from the items it passes in (see job-model.ts).
 */
import { Pause, Play, Square } from 'lucide-react';
import { useDataT } from './catalog';
import { type JobStatusKey, jobCounts, jobPercent, jobStatus } from './job-model';
import { Queue, type QueueState } from './Queue';
import type { QueueItem } from './queue-model';

export interface JobQueueProps {
  items: QueueItem[];
  onChange: (items: QueueItem[]) => void;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onRetry: (id: string) => void;
  /** Jobs per minute, shown under the progress bar when the app measures it. */
  rate?: number;
  state?: QueueState;
}

const statusKey: Record<
  JobStatusKey,
  | 'Data.JobQueue.Status.Paused'
  | 'Data.JobQueue.Status.Running'
  | 'Data.JobQueue.Status.Waiting'
  | 'Data.JobQueue.Status.Idle'
> = {
  paused: 'Data.JobQueue.Status.Paused',
  running: 'Data.JobQueue.Status.Running',
  waiting: 'Data.JobQueue.Status.Waiting',
  idle: 'Data.JobQueue.Status.Idle',
};

const buttonClass =
  'inline-flex cursor-pointer items-center gap-1 rounded-blue-design-sm border border-line px-3 py-1.5 text-sm text-fg transition-colors hover:border-acc hover:text-acc active:bg-acc/10 focus-visible:outline-2 focus-visible:outline-acc';

/**
 * Every label sits in the same grid cell; only the active one is visible. The cell is as wide as
 * the widest label, so a toggle that swaps labels keeps its size. Inactive labels are hidden from
 * screen readers too, so the button name is the active label alone.
 */
function StackedLabel({ labels, active }: { labels: string[]; active: number }) {
  return (
    <span className="inline-grid">
      {labels.map((label, i) => (
        <span
          key={label}
          className={`col-start-1 row-start-1 ${i === active ? '' : 'invisible'}`}
          aria-hidden={i === active ? undefined : true}
        >
          {label}
        </span>
      ))}
    </span>
  );
}

export function JobQueue({
  items,
  onChange,
  paused,
  onPause,
  onResume,
  onStop,
  onRetry,
  rate,
  state = 'ready',
}: JobQueueProps) {
  const t = useDataT();
  const counts = jobCounts(items);
  const percent = jobPercent(items);
  const status = jobStatus(paused, counts);
  const stats = [
    { key: 'Data.JobQueue.Stat.Waiting' as const, value: counts.waiting, tone: 'text-mute' },
    { key: 'Data.JobQueue.Stat.Running' as const, value: counts.running, tone: 'text-acc' },
    { key: 'Data.JobQueue.Stat.Done' as const, value: counts.done, tone: 'text-ok' },
    { key: 'Data.JobQueue.Stat.Failed' as const, value: counts.failed, tone: 'text-bad' },
  ];
  const finished = status === 'idle' || items.length === 0;

  return (
    <section aria-label={t('Data.JobQueue.Label')} className="flex flex-col gap-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-fg" role="status">
          {t(statusKey[status])}
        </p>
        <div className="flex flex-wrap gap-2">
          {/* One button for both states: its width is the wider label, so toggling never moves the row. */}
          <button
            type="button"
            className={buttonClass}
            onClick={paused ? onResume : onPause}
            disabled={!paused && finished}
          >
            {paused ? (
              <Play size={16} aria-hidden="true" />
            ) : (
              <Pause size={16} aria-hidden="true" />
            )}
            <StackedLabel
              labels={[t('Data.JobQueue.Pause.Action'), t('Data.JobQueue.Resume.Action')]}
              active={paused ? 1 : 0}
            />
          </button>
          <button type="button" className={buttonClass} onClick={onStop} disabled={finished}>
            <Square size={16} aria-hidden="true" />
            {t('Data.JobQueue.Stop.Action')}
          </button>
        </div>
      </header>

      <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7rem),1fr))] gap-2">
        {stats.map((stat) => (
          <div
            key={stat.key}
            className="flex flex-col gap-1 rounded-blue-design-sm border border-line bg-bg p-2"
          >
            <dt className="text-xs text-mute">{t(stat.key)}</dt>
            <dd className={`text-lg font-semibold tabular-nums ${stat.tone}`}>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap justify-between gap-2 text-xs text-mute">
          <span className="tabular-nums">{percent}%</span>
          {rate !== undefined && <span>{t('Data.JobQueue.Rate', { rate })}</span>}
        </div>
        <progress
          className="w-full"
          max={100}
          value={percent}
          aria-label={t('Data.Queue.Progress.Label')}
        />
      </div>

      <Queue items={items} onChange={onChange} onRetry={onRetry} state={state} />
    </section>
  );
}
