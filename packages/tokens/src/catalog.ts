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
      'Tokens.Theme.Title': 'Apparence',
      'Tokens.Theme.Skin.Label': 'Style',
      'Tokens.Theme.Mode.Label': 'Mode',
      'Tokens.Theme.Scale.Label': 'Taille de l’interface',
      'Tokens.Theme.Units.Label': 'Unités',
      'Tokens.Theme.Filter.Title': 'Filtre de lumière jaune',
      'Tokens.Theme.Skin.Default.Label': 'Défaut',
      'Tokens.Theme.Skin.Retro.Label': 'Biseau rétro',
      'Tokens.Theme.Skin.Glass.Label': 'Verre',
      'Tokens.Theme.Skin.Soft.Label': 'Studio doux',
      'Tokens.Theme.Skin.Candy.Label': 'Bonbon',
      'Tokens.Theme.Mode.Light.Label': 'Clair',
      'Tokens.Theme.Mode.Dark.Label': 'Sombre',
      'Tokens.Theme.Mode.Auto.Label': 'Auto',
      'Tokens.Theme.Units.Mm.Label': 'Millimètres',
      'Tokens.Theme.Units.In.Label': 'Pouces',
      'Tokens.Theme.Units.Both.Label': 'Les deux',
      'Tokens.Theme.Filter.On.Label': 'Activer',
      'Tokens.Theme.Filter.Automatic.Label': 'Automatique',
      'Tokens.Theme.Filter.Start.Label': 'Début',
      'Tokens.Theme.Filter.End.Label': 'Fin',
      'Tokens.Theme.Filter.Strength.Label': 'Intensité',
      'Tokens.Showcase.Title': 'Jetons de conception',
      'Tokens.Showcase.Scroll.Title': 'Défilement',
    },
    {
      'Tokens.Theme.Title': 'Appearance',
      'Tokens.Theme.Skin.Label': 'Style',
      'Tokens.Theme.Mode.Label': 'Mode',
      'Tokens.Theme.Scale.Label': 'Interface size',
      'Tokens.Theme.Units.Label': 'Units',
      'Tokens.Theme.Filter.Title': 'Yellow light filter',
      'Tokens.Theme.Skin.Default.Label': 'Default',
      'Tokens.Theme.Skin.Retro.Label': 'Retro bevel',
      'Tokens.Theme.Skin.Glass.Label': 'Glass',
      'Tokens.Theme.Skin.Soft.Label': 'Soft studio',
      'Tokens.Theme.Skin.Candy.Label': 'Candy',
      'Tokens.Theme.Mode.Light.Label': 'Light',
      'Tokens.Theme.Mode.Dark.Label': 'Dark',
      'Tokens.Theme.Mode.Auto.Label': 'Auto',
      'Tokens.Theme.Units.Mm.Label': 'Millimetres',
      'Tokens.Theme.Units.In.Label': 'Inches',
      'Tokens.Theme.Units.Both.Label': 'Both',
      'Tokens.Theme.Filter.On.Label': 'Turn on',
      'Tokens.Theme.Filter.Automatic.Label': 'Automatic',
      'Tokens.Theme.Filter.Start.Label': 'Start',
      'Tokens.Theme.Filter.End.Label': 'End',
      'Tokens.Theme.Filter.Strength.Label': 'Strength',
      'Tokens.Showcase.Title': 'Design tokens',
      'Tokens.Showcase.Scroll.Title': 'Scrolling',
    },
  ),
);

export type MessageKey = keyof typeof tokensMessages.fr;

export const { useT: useTokensT } = createI18n(tokensMessages);
