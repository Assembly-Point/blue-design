/**
 * variants.tsx: the onboarding tour's design options (clickable dots, step rail) for the gallery
 *
 * Context: the team compares the tour's looks in the gallery and votes on them in the Vetos page. The
 * gallery needs a short sample tour to show each look, so this file holds three sample steps (welcome,
 * pick a look, done) and renders the tour with them.
 * What it implements: the sample steps, and one VariantMeta per look: dots on top that jump to any
 * step, and a labelled step rail beside the content for desktop. Both pass no-op skip and finish
 * handlers, so the gallery never changes saved progress.
 * Gotcha: the sample steps are English text only, so this demo is not a translation check.
 */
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
