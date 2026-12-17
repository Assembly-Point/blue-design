import { defineNested } from '@apds/i18n/core';
import { Languages, Monitor, Moon, Sun } from 'lucide-react';
import { useMemo } from 'react';
import { Btn } from '../kit';
import { markOnboardingDone } from './coldStart';
import { Onboarding } from './Onboarding';
import { type OnboardingStore, readProgress, resetProgress, saveProgress } from './progress';
import { type OnboardingLang, onboardingSteps } from './steps';

export type ThemeChoice = 'auto' | 'light' | 'dark';

const flowMessages = defineNested('systems.onboardingFlow', {
  fr: { light: 'Clair', dark: 'Sombre', auto: 'Auto', langHint: 'Langue de l’interface' },
  en: { light: 'Light', dark: 'Dark', auto: 'Auto', langHint: 'Interface language' },
});

export interface OnboardingFlowProps {
  lang: OnboardingLang;
  onLang: (lang: OnboardingLang) => void;
  theme: ThemeChoice;
  onTheme: (theme: ThemeChoice) => void;
  onFinish: () => void;
  /** Store for the last step reached and the done flag. Omit to keep progress in the URL only. */
  store?: OnboardingStore;
  progressKey?: string;
  doneKey?: string;
}

/** The first-run flow: welcome, language, theme, then a tour summary. Controls live in the steps. */
export function OnboardingFlow({
  lang,
  onLang,
  theme,
  onTheme,
  onFinish,
  store,
  progressKey = 'apds.onboarding.step',
  doneKey,
}: OnboardingFlowProps) {
  const steps = useMemo(() => onboardingSteps(lang), [lang]);
  const m = flowMessages.at(lang);
  const initialStep = store ? readProgress(store, progressKey, steps.length) : 0;
  const themeOptions: [ThemeChoice, string, typeof Sun][] = [
    ['light', m.light, Sun],
    ['dark', m.dark, Moon],
    ['auto', m.auto, Monitor],
  ];
  const finish = () => {
    if (store) {
      resetProgress(store, progressKey);
      if (doneKey) markOnboardingDone(store, doneKey);
    }
    onFinish();
  };
  const children = [
    undefined,
    <div
      key="lang"
      role="group"
      aria-label={m.langHint}
      style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
    >
      <Btn
        primary={lang === 'fr'}
        pressed={lang === 'fr'}
        icon={<Languages size={16} />}
        onClick={() => onLang('fr')}
      >
        Français
      </Btn>
      <Btn
        primary={lang === 'en'}
        pressed={lang === 'en'}
        icon={<Languages size={16} />}
        onClick={() => onLang('en')}
      >
        English
      </Btn>
    </div>,
    <div key="theme" role="group" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {themeOptions.map(([value, label, Icon]) => (
        <Btn
          key={value}
          pressed={theme === value}
          primary={theme === value}
          icon={<Icon size={16} />}
          onClick={() => onTheme(value)}
        >
          {label}
        </Btn>
      ))}
    </div>,
    undefined,
  ];
  return (
    <Onboarding
      steps={steps}
      lang={lang}
      initialStep={initialStep}
      onStepChange={store ? (i) => saveProgress(store, progressKey, i) : undefined}
      onFinish={finish}
      onSkip={finish}
    >
      {children}
    </Onboarding>
  );
}
