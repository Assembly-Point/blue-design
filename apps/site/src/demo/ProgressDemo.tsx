/**
 * ProgressDemo.tsx: harvest and bake progress, two live jobs with count and time left.
 *
 * Where it lives: apps/site/src/demo, route /demo/progress.
 * What it does: one button starts the day: crates are picked at Champ du Ruisseau while pies bake for the
 * market, each Progress with its own count and ETA. Below, the other states: undetermined, failed, done.
 * Gotcha: the jobs are simulated (see useJob.ts). The delays are uneven on purpose, so the ETA has
 * something to smooth.
 */
import { Button, LanguageSwitcher, Progress, type ProgressProps } from '@blue-design/ui';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { Ds } from '../farm/xray';
import { usePlayFlowT } from './playFlow.i18n';
import { useJob } from './useJob';

const CRATES = 36;
const BATCHES = 20;
/** Milliseconds per item: steady, but not perfectly even. */
const PICK_MS = [400, 650, 500, 900, 450, 700, 550];
const BAKE_MS = [700, 500, 900, 600, 800];

/** A Progress with its name written above it: the component's own label is only for screen readers. */
function Captioned(props: ProgressProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium">{props.label}</span>
      <Ds name="Progress">
        <Progress {...props} />
      </Ds>
    </div>
  );
}

/** Two simulated jobs (picking and baking) and the other Progress states. */
export function ProgressDemo() {
  const t = usePlayFlowT();
  const harvest = useJob(CRATES, PICK_MS);
  const bake = useJob(BATCHES, BAKE_MS);
  const running = harvest.running || bake.running;

  const start = () => {
    harvest.start();
    bake.start();
  };
  const pause = () => {
    harvest.pause();
    bake.pause();
  };
  const reset = () => {
    harvest.reset();
    bake.reset();
  };

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <h1 className="m-0 text-3xl font-bold">{t('Flow.Progress.Title')}</h1>
        <LanguageSwitcher variant="toggle" />
      </div>

      <section className="flex flex-col gap-4 rounded-blue-design border border-line p-5">
        <Captioned
          label={t('Flow.Progress.Harvest.Label')}
          value={harvest.value}
          max={harvest.total}
          count
          remainingMs={harvest.left}
          status={harvest.done ? 'done' : 'running'}
        />
        <Captioned
          label={t('Flow.Progress.Bake.Label')}
          value={bake.value}
          max={bake.total}
          count
          remainingMs={bake.left}
          status={bake.done ? 'done' : 'running'}
        />
        <div className="flex flex-wrap gap-2">
          {running ? (
            <Button variant="secondary" icon={<Pause className="size-4" />} onClick={pause}>
              {t('Flow.Progress.Pause.Action')}
            </Button>
          ) : (
            <Button variant="primary" icon={<Play className="size-4" />} onClick={start}>
              {t('Flow.Progress.Start.Action')}
            </Button>
          )}
          <Button variant="ghost" icon={<RotateCcw className="size-4" />} onClick={reset}>
            {t('Flow.Progress.Restart.Action')}
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-0 text-lg font-semibold">{t('Flow.Progress.Samples.Title')}</h2>
        <Captioned label={t('Flow.Progress.Indeterminate.Label')} count />
        <Captioned
          label={t('Flow.Progress.Failed.Label')}
          value={3}
          max={12}
          count
          status="error"
        />
        <Captioned
          label={t('Flow.Progress.Done.Label')}
          value={CRATES}
          max={CRATES}
          count
          status="done"
        />
      </section>
    </div>
  );
}
