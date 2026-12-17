import type { VariantMeta } from '../kit';
import { Onboarding } from './Onboarding';
import { OnboardingFlow } from './OnboardingFlow';
import { onboardingSteps } from './steps';

const steps = [
  { id: 'welcome', title: 'Welcome', body: 'A short tour of what you can do here.' },
  { id: 'theme', title: 'Pick a look', body: 'Light, dark or follow your device.' },
  { id: 'done', title: 'You are set', body: 'Everything can be changed later in settings.' },
];

export const onboardingVariants: VariantMeta[] = [
  {
    id: 'onboarding-dots',
    component: 'Onboarding',
    name: 'Clickable dots',
    note: 'Dots on top, each jumps to its step; ?step= in the URL.',
    render: () => <Onboarding steps={steps} onSkip={() => undefined} onFinish={() => undefined} />,
  },
  {
    id: 'onboarding-rail',
    component: 'Onboarding',
    name: 'Step rail',
    note: 'Labelled steps beside the content; desktop-first.',
    render: () => <Onboarding steps={steps} layout="rail" onFinish={() => undefined} />,
  },
  {
    id: 'onboarding-flow',
    component: 'OnboardingFlow',
    name: 'Premier lancement',
    note: 'Bienvenue, langue, apparence, puis fin. Ouvert une fois par session.',
    render: () => (
      <OnboardingFlow
        lang="fr"
        onLang={() => undefined}
        theme="auto"
        onTheme={() => undefined}
        onFinish={() => undefined}
      />
    ),
  },
];
