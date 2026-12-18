import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n/core';
import { Languages, Monitor, Moon, Sun } from 'lucide-react';
import { useMemo } from 'react';
import { Btn } from '../kit';
import { markOnboardingDone } from './coldStart';
import { Onboarding } from './Onboarding';
import { type OnboardingStore, readProgress, resetProgress, saveProgress } from './progress';
import { type OnboardingLang, onboardingSteps } from './steps';

export type ThemeChoice = 'auto' | 'light' | 'dark';

const flowMessages = registerCatalog(
  'systems.onboardingFlow',
  defineMessages(
    {
      'Onboarding.Flow.Theme.Light': 'Clair',
      'Onboarding.Flow.Theme.Dark': 'Sombre',
      'Onboarding.Flow.Theme.Auto': 'Auto',
      'Onboarding.Flow.Lang.Label': 'Langue de l’interface',
    },
    {
      'Onboarding.Flow.Theme.Light': 'Light',
      'Onboarding.Flow.Theme.Dark': 'Dark',
      'Onboarding.Flow.Theme.Auto': 'Auto',
      'Onboarding.Flow.Lang.Label': 'Interface language',
    },
  ),
);

const { useT } = createI18n(flowMessages);
type FlowMsgKey = keyof typeof flowMessages.fr;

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
  const t = useT(lang);
  const initialStep = store ? readProgress(store, progressKey, steps.length) : 0;
  const themeOptions: [ThemeChoice, FlowMsgKey, typeof Sun][] = [
    ['light', 'Onboarding.Flow.Theme.Light', Sun],
    ['dark', 'Onboarding.Flow.Theme.Dark', Moon],
    ['auto', 'Onboarding.Flow.Theme.Auto', Monitor],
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
      aria-label={t('Onboarding.Flow.Lang.Label')}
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
          {t(label)}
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
