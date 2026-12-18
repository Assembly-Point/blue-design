/**
 * CameraDemo.tsx: the Leaf scanner, photograph a blueberry leaf and get a disease check.
 *
 * Where it lives: apps/site/src/demo, route /demo/camera.
 * What it does: the Webcam takes a photo (or "Scan a sample leaf" uses a bundled picture, for devices with
 * no camera). A short "analysing" moment later a result card names the pest from PESTS, its risk, how sure
 * the scanner is and what to do. Scans stack up in a history; a click on one shows its card again.
 * Gotcha: there is no vision model. diagnose() in leafScan.ts is deterministic, and the card says "estimate,
 * confirm in the field" so a guess is never shown as confirmed.
 */

import { useLocale } from '@blue-design/i18n';
import { Alert, Badge, type BadgeTone, Button, Progress, Webcam } from '@blue-design/ui';
import { ScanLine } from 'lucide-react';
import { useEffect, useState } from 'react';
import { L, PESTS } from '../farm/domain';
import { Ds } from '../farm/xray';
import { photoUrl } from './farmPhotos';
import { ADVICE, diagnose, type ScanResult, type Severity } from './leafScan';
import { usePlayMediaT } from './playMedia.i18n';

const SCAN_MS = 1200;
const HISTORY = 8;

interface Scan {
  result: ScanResult;
  src: string;
}

const ALERT_TONE: Record<Severity, 'success' | 'info' | 'warning' | 'danger'> = {
  none: 'success',
  low: 'info',
  medium: 'warning',
  high: 'danger',
};
const BADGE_TONE: Record<Severity, BadgeTone> = {
  none: 'ok',
  low: 'neutral',
  medium: 'warn',
  high: 'bad',
};

/** The leaf scanner: webcam or sample leaf in, a diagnosis card out. */
export function CameraDemo() {
  const t = usePlayMediaT();
  const { locale } = useLocale();
  const [scans, setScans] = useState<Scan[]>([]);
  const [pending, setPending] = useState<string | null>(null);
  const [shownIndex, setShownIndex] = useState(0);
  const [counter, setCounter] = useState(0);

  // The analysis takes a moment, like a real model would; the result lands when the timer ends.
  useEffect(() => {
    if (pending === null) return;
    const timer = window.setTimeout(() => {
      const next = counter + 1;
      setCounter(next);
      setScans((prev) => [{ result: diagnose(next), src: pending }, ...prev].slice(0, HISTORY));
      setShownIndex(0);
      setPending(null);
    }, SCAN_MS);
    return () => window.clearTimeout(timer);
  }, [pending, counter]);

  const shown = scans[shownIndex];
  const pest = shown?.result.pestId ? PESTS.find((p) => p.id === shown.result.pestId) : undefined;
  const tone = shown ? shown.result.severity : 'none';

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold">{t('Play.Camera.Title')}</h1>

      <section aria-label={t('Play.Camera.Live.Title')} className="flex flex-col gap-3">
        <h2 className="m-0 text-sm font-semibold text-mute">{t('Play.Camera.Live.Title')}</h2>
        <Ds name="Webcam">
          <Webcam
            onSnapshot={(url) => {
              if (pending === null) setPending(url);
            }}
          />
        </Ds>
        <div>
          <Button
            variant="secondary"
            icon={<ScanLine className="size-4" />}
            disabled={pending !== null}
            onClick={() => setPending(photoUrl('leaf.svg'))}
          >
            {t('Play.Camera.Sample.Action')}
          </Button>
        </div>
      </section>

      {pending !== null && (
        <Ds name="Progress">
          <Progress label={t('Play.Camera.Scanning.Label')} />
        </Ds>
      )}

      {shown ? (
        <section aria-label={t('Play.Camera.Result.Title')} className="flex flex-col gap-3">
          <h2 className="m-0 text-sm font-semibold text-mute">{t('Play.Camera.Result.Title')}</h2>
          <div className="flex flex-col gap-4 rounded-blue-design border border-line p-4 sm:flex-row">
            <img
              src={shown.src}
              alt={t('Play.Camera.Photo.Alt', { n: shown.result.scan })}
              className="h-40 w-full rounded-blue-design-sm border border-line object-cover sm:w-56"
            />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <Ds name="Alert">
                <Alert
                  tone={ALERT_TONE[tone]}
                  title={pest ? L(pest.name, locale) : t('Play.Camera.Healthy.Title')}
                >
                  {L(ADVICE[pest ? pest.id : 'healthy'], locale)}
                </Alert>
              </Ds>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={BADGE_TONE[tone]}>{t(`Play.Camera.Severity.${tone}`)}</Badge>
                <Badge variant="outline">
                  {t('Play.Camera.Confidence', { n: shown.result.confidence })}
                </Badge>
              </div>
              <p className="m-0 text-xs text-mute">{t('Play.Camera.Estimate')}</p>
            </div>
          </div>
        </section>
      ) : (
        pending === null && <p className="m-0 text-sm text-mute">{t('Play.Camera.Empty')}</p>
      )}

      {scans.length > 0 && (
        <section aria-label={t('Play.Camera.History.Title')}>
          <h2 className="m-0 mb-2 text-sm font-semibold text-mute">
            {t('Play.Camera.History.Title')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {scans.map((scan, index) => (
              <button
                key={scan.result.scan}
                type="button"
                aria-pressed={index === shownIndex}
                aria-label={t('Play.Camera.Scan.Label', { n: scan.result.scan })}
                onClick={() => setShownIndex(index)}
                className="rounded-blue-design-sm border border-line p-0.5 aria-pressed:border-acc aria-pressed:bg-acc/15 hover:bg-fg/10"
              >
                <img src={scan.src} alt="" className="h-16 w-20 rounded-sm object-cover" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
