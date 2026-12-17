/**
 * catalog.ts: the French and English strings of the ui package's own controls
 *
 * Context: declared with defineMessages from @apds/i18n and registered for the parity test.
 * Only text the package itself shows lives here; labels an app passes in stay the app's own.
 */
import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';

export const uiControlMessages = registerCatalog(
  'ui',
  defineMessages(
    {
      loading: 'Chargement',
      resizePanels: 'Redimensionner les panneaux',
      backgroundBlur: 'Flou d’arrière-plan',
      backgroundDarkness: 'Obscurité de l’arrière-plan',
      reset: 'Réinitialiser',
      'switcher.label': 'Langue',
      'switcher.fr': 'Français',
      'switcher.en': 'English',
      'switcher.short.fr': 'FR',
      'switcher.short.en': 'EN',
      'switcher.switchTo': 'Passer en {language}',
    },
    {
      loading: 'Loading',
      resizePanels: 'Resize panels',
      backgroundBlur: 'Background blur',
      backgroundDarkness: 'Background darkness',
      reset: 'Reset',
      'switcher.label': 'Language',
      'switcher.fr': 'Français',
      'switcher.en': 'English',
      'switcher.short.fr': 'FR',
      'switcher.short.en': 'EN',
      'switcher.switchTo': 'Switch to {language}',
    },
  ),
);

export const { useT: useUiT } = createI18n(uiControlMessages);
