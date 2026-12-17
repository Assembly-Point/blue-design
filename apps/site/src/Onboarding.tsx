/**
 * Onboarding.tsx: the first-visit flow (language, theme, short tour with skip) and its replay.
 *
 * Where it lives: apps/site/src. OnboardingGate is mounted once in Layout; OnboardingSettingsPage
 * sits at /settings/onboarding.
 * Problem: a new visitor lands on a wiki with no hint of the language, the look or the layout.
 * Asking every question up front is too much, so the flow stays three short steps, each skippable.
 * What it does: remembers the step in localStorage (key apds.onboarding.v1) so a reload resumes
 * where the visitor stopped. Skip or finish marks it done. Replay resets it from Settings.
 * Gotcha: language and theme are written by the shared LanguageSwitcher and ThemePicker, not here.
 * The progress is per browser, not per account.
 */
import { localAdapter } from '@apds/core/storage';
import { useLocale } from '@apds/i18n';
import { ThemePicker } from '@apds/tokens';
import { Button, LanguageSwitcher } from '@apds/ui';
import { ChevronRight, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSiteT } from './i18n';

const KEY = 'apds.onboarding.v1';
const EVENT = 'apds:onboarding';
const LAST_STEP = 2;

interface Progress {
  step: number;
  done: boolean;
}

function readProgress(): Progress {
  try {
    const raw = localAdapter().getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Progress>;
      if (typeof p.step === 'number' && typeof p.done === 'boolean') {
        return { step: Math.min(Math.max(0, Math.trunc(p.step)), LAST_STEP), done: p.done };
      }
    }
  } catch {
    // Storage blocked or corrupt: start the flow again.
  }
  return { step: 0, done: false };
}

function writeProgress(p: Progress) {
  try {
    localAdapter().setItem(KEY, JSON.stringify(p));
  } catch {
    // Private mode: the flow still works for this visit.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Shared progress: every mounted copy re-reads storage when any of them changes it. */
function useOnboarding() {
  const [p, setP] = useState<Progress>(readProgress);
  useEffect(() => {
    const sync = () => setP(readProgress());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return {
    p,
    next: () => writeProgress({ step: Math.min(p.step + 1, LAST_STEP), done: p.step >= LAST_STEP }),
    skip: () => writeProgress({ step: p.step, done: true }),
    restart: () => writeProgress({ step: 0, done: false }),
  };
}

/** The three steps. Shown at the bottom of the page until the visitor finishes or skips. */
function OnboardingCard() {
  const t = useSiteT();
  const { locale } = useLocale();
  const lang = locale === 'en' ? 'en' : 'fr';
  const { p, next, skip } = useOnboarding();
  const last = p.step >= LAST_STEP;
  const titles = [
    'Site.Onboarding.Welcome.Title',
    'Site.Onboarding.Theme.Title',
    'Site.Onboarding.Tour.Title',
  ] as const;
  const title = titles[p.step] ?? titles[0];
  return (
    <section
      aria-labelledby="onboarding-title"
      className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-40 mx-auto md:bottom-3 max-w-[32rem] rounded-xl border border-line bg-panel p-4 shadow-lg"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="onboarding-title" className="text-base font-semibold">
          {t(title)}
        </h2>
        <Button
          variant="ghost"
          icon={<X aria-hidden="true" className="size-4" />}
          onClick={skip}
          aria-label={t('Site.Onboarding.Skip.Action')}
        />
      </div>
      <div className="mt-3">
        {p.step === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-mute">{t('Site.Onboarding.Welcome.Body')}</p>
            <LanguageSwitcher variant="toggle" />
          </div>
        )}
        {p.step === 1 && (
          <div className="space-y-3">
            <p className="text-sm text-mute">{t('Site.Onboarding.Theme.Body')}</p>
            <ThemePicker variant="swatches" locale={lang} />
          </div>
        )}
        {p.step === 2 && (
          <ul className="list-disc space-y-1 pl-5 text-sm text-mute">
            <li>{t('Site.Onboarding.Tour.Menu')}</li>
            <li>{t('Site.Onboarding.Tour.Search')}</li>
            <li>{t('Site.Onboarding.Tour.Settings')}</li>
          </ul>
        )}
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {!last && (
          <Button variant="ghost" onClick={skip}>
            {t('Site.Onboarding.Skip.Action')}
          </Button>
        )}
        <Button
          variant="primary"
          icon={last ? undefined : <ChevronRight aria-hidden="true" className="size-4" />}
          onClick={last ? skip : next}
        >
          {last ? t('Site.Onboarding.Finish.Action') : t('Site.Onboarding.Next.Action')}
        </Button>
      </div>
    </section>
  );
}

/** Mounted in Layout: shows the flow until it is done. */
export function OnboardingGate() {
  const { p } = useOnboarding();
  return p.done ? null : <OnboardingCard />;
}

/** /settings/onboarding: replays the flow from the start. */
export function OnboardingSettingsPage() {
  const t = useSiteT();
  const { p, restart } = useOnboarding();
  return (
    <div className="max-w-[48rem] space-y-3">
      <p className="text-sm text-mute">{t('Site.Onboarding.Settings.Body')}</p>
      <Button onClick={restart} disabled={!p.done && p.step === 0}>
        {t('Site.Onboarding.Replay.Action')}
      </Button>
    </div>
  );
}
