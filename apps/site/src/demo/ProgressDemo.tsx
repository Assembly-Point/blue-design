import {
  Button,
  LanguageSwitcher,
  nextRate,
  Progress,
  type RateState,
  remainingMs,
} from '@blue-design/ui';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteT } from '../i18n';

const TOTAL = 29;
/** Milliseconds each diagram takes: steady, but not perfectly even, so the ETA has something to smooth. */
const STEP_MS = [400, 650, 500, 900, 450, 700, 550];

/** Progress with count and time left, running on a sample job of 29 items (like the Hexalt rules booklet). */
export function ProgressDemo() {
  const t = useSiteT();
  const [value, setValue] = useState(0);
  const [running, setRunning] = useState(false);
  const [rate, setRate] = useState<RateState | null>(null);

  // Advance one item at a time while running; stop at the end.
  useEffect(() => {
    if (!running) return;
    if (value >= TOTAL) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(
      () => {
        const next = value + 1;
        setValue(next);
        setRate((prev) => nextRate(prev, next, performance.now()));
      },
      STEP_MS[value % STEP_MS.length],
    );
    return () => window.clearTimeout(timer);
  }, [running, value]);

  const start = () => {
    if (value >= TOTAL) {
      setValue(0);
      setRate(null);
    }
    // Restart the clock from now, keeping the smoothed rate if we are resuming.
    setRate((prev) =>
      prev && prev.value === value
        ? { ...prev, atMs: performance.now() }
        : nextRate(null, value, performance.now()),
    );
    setRunning(true);
  };

  const done = value >= TOTAL;
  const left = done ? 0 : remainingMs(value, TOTAL, rate?.rate ?? null);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-3xl font-bold">{t('Site.Demo.Page.Progress.Title')}</h1>
          <p className="m-0 text-sm text-mute">{t('Site.Demo.Progress.Intro')}</p>
        </div>
        <LanguageSwitcher variant="toggle" />
      </div>

      <section className="flex flex-col gap-3 rounded-blue-design border border-line p-5">
        <Progress
          label={t('Site.Demo.Progress.Run.Label')}
          value={value}
          max={TOTAL}
          count
          remainingMs={left}
          status={done ? 'done' : 'running'}
        />
        <div className="flex flex-wrap gap-2">
          {running ? (
            <Button
              variant="secondary"
              icon={<Pause className="size-4" />}
              onClick={() => setRunning(false)}
            >
              {t('Site.Demo.Progress.Pause.Action')}
            </Button>
          ) : (
            <Button variant="primary" icon={<Play className="size-4" />} onClick={start}>
              {t('Site.Demo.Progress.Start.Action')}
            </Button>
          )}
          <Button
            variant="ghost"
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              setRunning(false);
              setValue(0);
              setRate(null);
            }}
          >
            {t('Site.Demo.Progress.Restart.Action')}
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="m-0 text-lg font-semibold">{t('Site.Demo.Progress.Samples.Title')}</h2>
        <Progress label={t('Site.Demo.Progress.Indeterminate.Label')} count />
        <Progress
          label={t('Site.Demo.Progress.Failed.Label')}
          value={3}
          max={TOTAL}
          count
          status="error"
        />
        <Progress
          label={t('Site.Demo.Progress.Done.Label')}
          value={TOTAL}
          max={TOTAL}
          count
          status="done"
        />
      </section>
    </div>
  );
}
