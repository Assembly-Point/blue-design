/**
 * shortcutI18n.ts: strings of the keyboard shortcuts settings. French is the source; English keeps the same keys.
 * Gotcha: kept apart from i18n.ts so the shortcut settings can change without touching the wiki catalog.
 */
import { createI18n, defineMessages, registerCatalog } from '@blue-design/i18n';

export const shortcutMessages = registerCatalog(
  'site-shortcuts',
  defineMessages(
    {
      title: 'Raccourcis clavier',
      'action.palette': 'Palette de commandes',
      record: 'Enregistrer une touche',
      recording: 'Appuyez sur une touche. Échap annule.',
      reset: 'Réinitialiser',
      'reset.all': 'Tout réinitialiser',
      'reset.undo': 'Annuler',
      'Shortcut.Reset.Done': 'Raccourcis réinitialisés',
    },
    {
      title: 'Keyboard shortcuts',
      'action.palette': 'Command palette',
      record: 'Record a new key',
      recording: 'Press a key. Esc cancels.',
      reset: 'Reset',
      'reset.all': 'Reset all',
      'reset.undo': 'Undo',
      'Shortcut.Reset.Done': 'Shortcuts reset',
    },
  ),
);

export const { useT: useShortcutT } = createI18n(shortcutMessages);
