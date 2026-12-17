/**
 * catalog.ts: the French and English strings of the three package (the 3D viewport and its toolbar)
 *
 * Context: declared with defineMessages from @apds/i18n and registered for the parity test. Labels an
 * app passes in stay the app's own; only the package's controls are here.
 * Use useThreeT() in components.
 */
import {
  createI18n,
  currentLocale,
  defineMessages,
  registerCatalog,
  translate,
  type Values,
} from '@apds/i18n/core';

export const threeMessages = registerCatalog(
  'three',
  defineMessages(
    {
      'Three.Viewport.Label': 'Fenêtre 3D. F ajuste au contenu, G affiche ou masque la grille.',
      'Three.Fit.Action': 'Ajuster au contenu (F)',
      'Three.Fit.Short': 'Ajuster',
      'Three.Grid.Action': 'Afficher ou masquer la grille (G)',
      'Three.Grid.Short': 'Grille',
      'Three.Demo.Dot.Label': 'Point Assembly Point',
      'Three.Demo.Picker.Label': 'Sélecteur',
    },
    {
      'Three.Viewport.Label': '3D viewport. F fits to content, G toggles the grid.',
      'Three.Fit.Action': 'Fit to content (F)',
      'Three.Fit.Short': 'Fit',
      'Three.Grid.Action': 'Toggle grid (G)',
      'Three.Grid.Short': 'Grid',
      'Three.Demo.Dot.Label': 'Assembly Point dot',
      'Three.Demo.Picker.Label': 'Picker',
    },
  ),
);

export const { useT: useThreeT } = createI18n(threeMessages);

export type ThreeMsgKey = keyof typeof threeMessages.fr;

/** For plain functions and demo components that are not hooks. */
export const threeMsg = (key: ThreeMsgKey, values?: Values): string =>
  translate(threeMessages, currentLocale(), key, values);
