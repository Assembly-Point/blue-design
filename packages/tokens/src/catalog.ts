/**
 * catalog.ts: the French and English strings of the tokens package (theme picker and showcase)
 *
 * Context: every package declares its strings with defineMessages from @apds/i18n and registers
 * them, so one parity test covers them all. The locale comes from the app's I18nProvider.
 */
import { createI18n, defineMessages, registerCatalog } from '@apds/i18n/core';

export const tokensMessages = registerCatalog(
  'tokens',
  defineMessages(
    {
      'theme.title': 'Apparence',
      'theme.skin': 'Style',
      'theme.mode': 'Mode',
      'theme.scale': 'Taille de l’interface',
      'theme.units': 'Unités',
      'theme.filter': 'Filtre de lumière jaune',
      'skin.default': 'Défaut',
      'skin.retro': 'Biseau rétro',
      'skin.glass': 'Verre',
      'skin.soft': 'Studio doux',
      'skin.candy': 'Bonbon',
      'mode.light': 'Clair',
      'mode.dark': 'Sombre',
      'mode.auto': 'Auto',
      'units.mm': 'Millimètres',
      'units.in': 'Pouces',
      'units.both': 'Les deux',
      'filter.on': 'Activer',
      'filter.automatic': 'Automatique',
      'filter.start': 'Début',
      'filter.end': 'Fin',
      'filter.strength': 'Intensité',
      'showcase.title': 'Jetons de conception',
      'showcase.scroll': 'Défilement',
    },
    {
      'theme.title': 'Appearance',
      'theme.skin': 'Style',
      'theme.mode': 'Mode',
      'theme.scale': 'Interface size',
      'theme.units': 'Units',
      'theme.filter': 'Yellow light filter',
      'skin.default': 'Default',
      'skin.retro': 'Retro bevel',
      'skin.glass': 'Glass',
      'skin.soft': 'Soft studio',
      'skin.candy': 'Candy',
      'mode.light': 'Light',
      'mode.dark': 'Dark',
      'mode.auto': 'Auto',
      'units.mm': 'Millimetres',
      'units.in': 'Inches',
      'units.both': 'Both',
      'filter.on': 'Turn on',
      'filter.automatic': 'Automatic',
      'filter.start': 'Start',
      'filter.end': 'End',
      'filter.strength': 'Strength',
      'showcase.title': 'Design tokens',
      'showcase.scroll': 'Scrolling',
    },
  ),
);

export type MessageKey = keyof typeof tokensMessages.fr;

export const { useT: useTokensT } = createI18n(tokensMessages);
