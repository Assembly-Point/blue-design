/**
 * ui-messages.ts: the strings that belong to the i18n package itself (the language switcher)
 *
 * Context: the LanguageSwitcher shows its own labels ("Français", "Switch to English") and those
 * labels must be translated like any other text, so they live in a catalog here. An app that
 * copies this file as a model gets the expected shape: French first, English with the same keys.
 * What it implements: uiMessages declares the six switcher strings in both languages, and useUiT
 * is the hook the switcher uses to read them in the current language.
 * Gotcha: the labels "Français" and "English" are the same in both catalogs on purpose, because
 * each language is always shown in its own name.
 */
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
