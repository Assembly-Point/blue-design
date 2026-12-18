import { defineMessages, registerCatalog, translate } from '@blue-design/i18n/core';
import type { StepDef } from './model';

export type OnboardingLang = 'fr' | 'en';

/** Ids are stable: they are stored in `?step=` links and in saved progress. */
export const ONBOARDING_STEP_IDS = ['welcome', 'language', 'theme', 'tour'] as const;
export type OnboardingStepId = (typeof ONBOARDING_STEP_IDS)[number];

export const stepsMessages = registerCatalog(
  'systems.onboardingSteps',
  defineMessages(
    {
      'Onboarding.Steps.Welcome.Title': 'Bienvenue',
      'Onboarding.Steps.Welcome.Description':
        'Quelques étapes rapides pour régler l’application à votre goût.',
      'Onboarding.Steps.Language.Title': 'Langue',
      'Onboarding.Steps.Language.Description':
        'Choisissez la langue de l’interface. Vous pourrez la changer dans les réglages.',
      'Onboarding.Steps.Theme.Title': 'Apparence',
      'Onboarding.Steps.Theme.Description': 'Clair, sombre, ou selon votre appareil.',
      'Onboarding.Steps.Tour.Title': 'C’est prêt',
      'Onboarding.Steps.Tour.Description':
        'Le menu, la recherche et les réglages sont toujours accessibles depuis le haut de l’écran.',
    },
    {
      'Onboarding.Steps.Welcome.Title': 'Welcome',
      'Onboarding.Steps.Welcome.Description':
        'A few quick steps to set the app up the way you like it.',
      'Onboarding.Steps.Language.Title': 'Language',
      'Onboarding.Steps.Language.Description':
        'Choose the language of the interface. You can change it later in settings.',
      'Onboarding.Steps.Theme.Title': 'Appearance',
      'Onboarding.Steps.Theme.Description': 'Light, dark, or follow your device.',
      'Onboarding.Steps.Tour.Title': 'You are set',
      'Onboarding.Steps.Tour.Description':
        'Menu, search and settings are always reachable from the top of the screen.',
    },
  ),
);

export type StepsMsgKey = keyof typeof stepsMessages.fr;

/** Plain-function translation (no React): the text of one key in one language. */
export const t = (lang: OnboardingLang, key: StepsMsgKey) => translate(stepsMessages, lang, key);

/** Step definitions in display order, with the copy for one language. */
export function onboardingSteps(lang: OnboardingLang): StepDef[] {
  return ONBOARDING_STEP_IDS.map((id) => ({
    id,
    title: t(lang, `Onboarding.Steps.${id}.Title` as StepsMsgKey),
    body: t(lang, `Onboarding.Steps.${id}.Description` as StepsMsgKey),
  }));
}
