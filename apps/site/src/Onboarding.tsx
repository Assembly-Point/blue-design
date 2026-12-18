/**
 * Onboarding.tsx: the first-visit flow as its own page (language, theme, quick tour) and its replay.
 *
 * Where it lives: apps/site/src. The pages sit at /onboarding, /onboarding/theme and /onboarding/tour
 * (router.tsx). OnboardingGate is mounted once in Layout and sends a first-time visitor there;
 * OnboardingSettingsPage sits at /settings/onboarding.
 * Problem: the flow was a floating card over every page, with no way back to an earlier step.
 * What it does: each step has its own URL, so Back, Next and a reload land on the same step. Skip or
 * Finish marks the flow done and returns to the home page. The gate sends a visitor to the flow at most
 * once per browser session, so leaving it half way does not trap them.
 * Gotcha: language and theme are written by the shared LanguageSwitcher and ThemePicker, not here.
 * The done flag is per browser (localStorage key apds.onboarding.v1), not per account.
 */
import { localAdapter, sessionAdapter } from '@blue-design/core/storage';
import { useLocale } from '@blue-design/i18n';
import { ThemePicker } from '@blue-design/tokens';
import { Button, LanguageSwitcher } from '@blue-design/ui';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteT } from './i18n';
import { isOnboardingPath, nextStep, ONBOARDING_PATHS, previousStep } from './onboardingPath';

const KEY = 'apds.onboarding.v1';
const EVENT = 'apds:onboarding';
const SHOWN_KEY = 'apds.onboarding.shown';

interface Progress {
  done: boolean;
}

function readDone(): boolean {
  try {
    const raw = localAdapter().getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Progress>;
      if (typeof p.done === 'boolean') return p.done;
    }
  } catch {
    // Storage blocked or corrupt: treat the flow as not done.
  }
  return false;
}

function writeDone(done: boolean) {
  try {
    localAdapter().setItem(KEY, JSON.stringify({ done }));
  } catch {
    // Private mode: the flow still works for this visit.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Once per browser session: the gate has already sent this visitor to the flow. */
function wasShownThisSession(): boolean {
  try {
    return sessionAdapter().getItem(SHOWN_KEY) === '1';
  } catch {
    return false;
  }
}

function markShownThisSession() {
  try {
    sessionAdapter().setItem(SHOWN_KEY, '1');
  } catch {
    // No session storage: the gate may send the visitor again on the next page load.
  }
}

/** Shared progress: every mounted copy re-reads storage when any of them changes it. */
function useOnboarding() {
  const [done, setDone] = useState<boolean>(readDone);
  useEffect(() => {
    const sync = () => setDone(readDone());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return {
    done,
    markDone: () => writeDone(true),
    restart: () => writeDone(false),
  };
}

/** One onboarding page. `step` is the index into ONBOARDING_PATHS and comes from the URL. */
export function OnboardingPage({ step }: { step: number }) {
  const t = useSiteT();
  const navigate = useNavigate();
  const { locale } = useLocale();
  const { markDone } = useOnboarding();
  const lang = locale === 'en' ? 'en' : 'fr';
  const last = step >= ONBOARDING_PATHS.length - 1;
  const titles = [
    'Site.Onboarding.Welcome.Title',
    'Site.Onboarding.Theme.Title',
    'Site.Onboarding.Tour.Title',
  ] as const;
  const title = titles[step] ?? titles[0];

  const goTo = (index: number) => void navigate({ to: ONBOARDING_PATHS[index] });
  const finish = () => {
    markDone();
    void navigate({ to: '/' });
  };

  return (
    <section aria-labelledby="onboarding-title" className="mx-auto max-w-[32rem] space-y-5">
      <h1
        id="onboarding-title"
        className="m-0 text-[clamp(1.75rem,4vw,2.5rem)] font-bold tracking-tight"
      >
        {t(title)}
      </h1>
      {step === 0 && (
        <div className="space-y-3">
          <p className="text-sm text-mute">{t('Site.Onboarding.Welcome.Body')}</p>
          <LanguageSwitcher variant="toggle" />
        </div>
      )}
      {step === 1 && (
        <div className="space-y-3">
          <p className="text-sm text-mute">{t('Site.Onboarding.Theme.Body')}</p>
          <ThemePicker variant="swatches" locale={lang} />
        </div>
      )}
      {step === 2 && (
        <ul className="list-disc space-y-1 pl-5 text-sm text-mute">
          <li>{t('Site.Onboarding.Tour.Menu')}</li>
          <li>{t('Site.Onboarding.Tour.Search')}</li>
          <li>{t('Site.Onboarding.Tour.Settings')}</li>
        </ul>
      )}
      <div className="flex items-center justify-between gap-3 pt-2">
        <Button
          variant="ghost"
          icon={<ChevronLeft aria-hidden="true" className="size-4" />}
          disabled={step === 0}
          onClick={() => goTo(previousStep(step))}
        >
          {t('Site.Onboarding.Back.Action')}
        </Button>
        <div className="flex gap-2">
          {!last && (
            <Button
              variant="ghost"
              icon={<X aria-hidden="true" className="size-4" />}
              onClick={finish}
            >
              {t('Site.Onboarding.Skip.Action')}
            </Button>
          )}
          <Button
            variant="primary"
            icon={last ? undefined : <ChevronRight aria-hidden="true" className="size-4" />}
            onClick={last ? finish : () => goTo(nextStep(step))}
          >
            {last ? t('Site.Onboarding.Finish.Action') : t('Site.Onboarding.Next.Action')}
          </Button>
        </div>
      </div>
    </section>
  );
}

/** Mounted in Layout: sends a first-time visitor to the flow once per session, until it is done. */
export function OnboardingGate() {
  const { done } = useOnboarding();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const onFlow = isOnboardingPath(pathname);

  useEffect(() => {
    if (done || onFlow || wasShownThisSession()) return;
    markShownThisSession();
    void navigate({ to: ONBOARDING_PATHS[0] });
  }, [done, onFlow, navigate]);

  return null;
}

/** /settings/onboarding: replays the flow from the first page. */
export function OnboardingSettingsPage() {
  const t = useSiteT();
  const navigate = useNavigate();
  const { restart } = useOnboarding();
  return (
    <div className="max-w-[48rem] space-y-3">
      <p className="text-sm text-mute">{t('Site.Onboarding.Settings.Body')}</p>
      <Button
        icon={<RotateCcw aria-hidden="true" className="size-4" />}
        onClick={() => {
          restart();
          void navigate({ to: ONBOARDING_PATHS[0] });
        }}
      >
        {t('Site.Onboarding.Replay.Action')}
      </Button>
    </div>
  );
}
