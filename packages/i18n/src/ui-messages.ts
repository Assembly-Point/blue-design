import { createI18n } from './context';
import { defineMessages } from './messages';

/** The package's own strings: also the model an app's catalog file should follow. */
export const uiMessages = defineMessages(
  {
    'switcher.label': 'Langue',
    'switcher.fr': 'Français',
    'switcher.en': 'English',
    'switcher.short.fr': 'FR',
    'switcher.short.en': 'EN',
    'switcher.switchTo': 'Passer en {language}',
  },
  {
    'switcher.label': 'Language',
    'switcher.fr': 'Français',
    'switcher.en': 'English',
    'switcher.short.fr': 'FR',
    'switcher.short.en': 'EN',
    'switcher.switchTo': 'Switch to {language}',
  },
);

export const { useT: useUiT } = createI18n(uiMessages);
