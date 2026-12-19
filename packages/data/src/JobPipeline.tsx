/**
 * JobPipeline.tsx: the stage view of a batch: one row per job, one segment per stage.
 *
 * Context: JobQueue says how many jobs are waiting, running or done. A pipeline also needs to say
 * where each job is: which stage it reached, which one failed, and which ones are still queued.
 * What it implements: a run status line (running, paused or stopped), Pause, Resume and Stop
 * buttons with icons (each disabled when the run state does not allow it, see pipeline-model.ts),
 * a count per stage state, then one row per job with a segment per stage. Every segment names its
 * state in text and in an icon, so colour is never the only signal.
 * Gotcha: the panel runs and stops nothing itself. It takes the jobs and the run state as props and
 * reports clicks through onPause, onResume and onStop; the app owns the stage states.
 */

import { useLocale } from '@blue-design/i18n/core';
import {
  CircleCheck,
  CirclePause,
  CircleX,
  Clock,
  Loader,
  Pause,
  Play,
  Square,
} from 'lucide-react';
import { useDataT } from './catalog';
import {
  canRun,
  formatRate,
  type PipelineJob,
  type RunState,
  type StageState,
} from './pipeline-model';

export interface JobPipelineProps {
  jobs: readonly PipelineJob[];
  run: RunState;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  /** Finished jobs per minute, already computed by the app (see pipelineRatePerMinute). */
  ratePerMinute?: number;
}

const buttonClass =
  'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-blue-design-sm border border-line px-3 py-1.5 text-sm text-fg transition-colors hover:border-acc hover:text-acc active:bg-acc/10 focus-visible:outline-2 focus-visible:outline-acc disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:text-fg disabled:active:bg-transparent sm:min-h-0';

const stateKey = {
  queued: 'Data.JobPipeline.State.Queued',
  running: 'Data.JobPipeline.State.Running',
  paused: 'Data.JobPipeline.State.Paused',
  done: 'Data.JobPipeline.State.Done',
  failed: 'Data.JobPipeline.State.Failed',
} as const;

const segmentTone: Record<StageState, string> = {
  queued: 'border-dashed border-line text-mute',
  running: 'border-acc bg-acc/15 text-acc',
  paused: 'border-mute bg-mute/15 text-fg',
  done: 'border-ok bg-ok/15 text-ok-ink',
  failed: 'border-bad bg-bad/15 text-bad-ink',
};

export function JobPipeline({
  jobs,
  run,
  onPause,
  onResume,
  onStop,
  ratePerMinute,
}: JobPipelineProps) {
  const t = useDataT();
  const { locale } = useLocale();
  const allowed = canRun(run);
  const runLabel = {
    running: t('Data.JobPipeline.Run.Running'),
    paused: t('Data.JobPipeline.Run.Paused'),
    stopped: t('Data.JobPipeline.Run.Stopped'),
  }[run];

  return (
    <section aria-label={t('Data.JobPipeline.Label')} className="flex flex-col gap-3">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-fg" role="status">
          {runLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonClass} onClick={onPause} disabled={!allowed.pause}>
            <Pause size={16} aria-hidden="true" />
            {t('Data.JobPipeline.Pause.Action')}
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={onResume}
            disabled={!allowed.resume}
          >
            <Play size={16} aria-hidden="true" />
            {t('Data.JobPipeline.Resume.Action')}
          </button>
          <button type="button" className={buttonClass} onClick={onStop} disabled={!allowed.stop}>
            <Square size={16} aria-hidden="true" />
            {t('Data.JobPipeline.Stop.Action')}
          </button>
        </div>
      </header>

      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {jobs.map((job) => (
          <li key={job.id} className="flex flex-col gap-1.5">
            <span className="min-w-0 truncate text-sm text-fg">{job.title}</span>
            <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-1.5 p-0">
              {job.stages.map((stage) => (
                <li
                  key={stage.id}
                  aria-label={`${stage.label}: ${t(stateKey[stage.state])}`}
                  className={`flex min-w-0 items-center gap-1.5 rounded-blue-design-sm border px-2 py-1.5 text-xs ${segmentTone[stage.state]}`}
                >
                  <StageIcon state={stage.state} />
                  <span className="min-w-0 truncate">{stage.label}</span>
                  <span className="ms-auto shrink-0">{t(stateKey[stage.state])}</span>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ul>

      {ratePerMinute !== undefined && (
        <p className="text-sm text-mute">
          {t('Data.JobPipeline.Rate', { rate: formatRate(ratePerMinute, locale) })}
        </p>
      )}
    </section>
  );
}

function StageIcon({ state }: { state: StageState }) {
  const size = 14;
  if (state === 'running') return <Loader size={size} aria-hidden="true" />;
  if (state === 'paused') return <CirclePause size={size} aria-hidden="true" />;
  if (state === 'done') return <CircleCheck size={size} aria-hidden="true" />;
  if (state === 'failed') return <CircleX size={size} aria-hidden="true" />;
  return <Clock size={size} aria-hidden="true" />;
}
