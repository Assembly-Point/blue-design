/**
 * libraryPicker.i18n.ts: the strings of the library switches on the Comparisons page. French is the source.
 *
 * Where it lives: apps/site/src. Used by LibraryPicker.tsx.
 * Gotcha: keep both languages on the same keys. Library names are not translated.
 */
import { createI18n, defineMessages } from '@blue-design/i18n';

export const libraryPickerMessages = defineMessages(
  {
    'Site.LibraryPicker.Group.Label': 'Bibliothèques à comparer',
    'Site.LibraryPicker.None.Text': 'Activez une bibliothèque pour voir ses comparaisons.',
  },
  {
    'Site.LibraryPicker.Group.Label': 'Libraries to compare',
    'Site.LibraryPicker.None.Text': 'Turn on a library to see its comparisons.',
  },
);

export const { useT: useLibraryPickerT } = createI18n(libraryPickerMessages);
