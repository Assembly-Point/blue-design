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
      'Ui.Button.Loading.Label': 'Chargement',
      'Ui.SplitPane.Resize.Label': 'Redimensionner les panneaux',
      'Ui.Backdrop.Blur.Label': 'Flou d’arrière-plan',
      'Ui.Backdrop.Darkness.Label': 'Obscurité de l’arrière-plan',
      'Ui.Backdrop.Reset.Action': 'Réinitialiser',
      'Ui.LanguageSwitcher.Label': 'Langue',
      'Ui.LanguageSwitcher.French.Label': 'Français',
      'Ui.LanguageSwitcher.English.Label': 'English',
      'Ui.LanguageSwitcher.French.Short': 'FR',
      'Ui.LanguageSwitcher.English.Short': 'EN',
      'Ui.LanguageSwitcher.SwitchTo.Label': 'Passer en {language}',
    },
    {
      'Ui.Button.Loading.Label': 'Loading',
      'Ui.SplitPane.Resize.Label': 'Resize panels',
      'Ui.Backdrop.Blur.Label': 'Background blur',
      'Ui.Backdrop.Darkness.Label': 'Background darkness',
      'Ui.Backdrop.Reset.Action': 'Reset',
      'Ui.LanguageSwitcher.Label': 'Language',
      'Ui.LanguageSwitcher.French.Label': 'Français',
      'Ui.LanguageSwitcher.English.Label': 'English',
      'Ui.LanguageSwitcher.French.Short': 'FR',
      'Ui.LanguageSwitcher.English.Short': 'EN',
      'Ui.LanguageSwitcher.SwitchTo.Label': 'Switch to {language}',
    },
  ),
);

export const { useT: useUiT } = createI18n(uiControlMessages);
