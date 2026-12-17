import type { StepDef } from './model';

export type OnboardingLang = 'fr' | 'en';

/** Ids are stable: they are stored in `?step=` links and in saved progress. */
export const ONBOARDING_STEP_IDS = ['welcome', 'language', 'theme', 'tour'] as const;
export type OnboardingStepId = (typeof ONBOARDING_STEP_IDS)[number];

const copy: Record<OnboardingLang, Record<OnboardingStepId, { title: string; body: string }>> = {
  fr: {
    welcome: {
      title: 'Bienvenue',
      body: 'Quelques étapes rapides pour régler l’application à votre goût.',
    },
    language: {
      title: 'Langue',
      body: 'Choisissez la langue de l’interface. Vous pourrez la changer dans les réglages.',
    },
    theme: {
      title: 'Apparence',
      body: 'Clair, sombre, ou selon votre appareil.',
    },
    tour: {
      title: 'C’est prêt',
      body: 'Le menu, la recherche et les réglages sont toujours accessibles depuis le haut de l’écran.',
    },
  },
  en: {
    welcome: {
      title: 'Welcome',
      body: 'A few quick steps to set the app up the way you like it.',
    },
    language: {
      title: 'Language',
      body: 'Choose the language of the interface. You can change it later in settings.',
    },
    theme: {
      title: 'Appearance',
      body: 'Light, dark, or follow your device.',
    },
    tour: {
      title: 'You are set',
      body: 'Menu, search and settings are always reachable from the top of the screen.',
    },
  },
};

/** Step definitions in display order, with the copy for one language. */
export function onboardingSteps(lang: OnboardingLang): StepDef[] {
  const c = copy[lang] ?? copy.en;
  return ONBOARDING_STEP_IDS.map((id) => ({ id, title: c[id].title, body: c[id].body }));
}
