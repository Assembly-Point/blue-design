/**
 * messages.ts: the words of the theme controls (Appearance, skins, modes, units), in French and English.
 *
 * Context: @apds/tokens draws the Appearance controls that every APDS app shows. Their labels must
 * follow the language the person chose, so the text lives here instead of in each component.
 * What it implements: the Locale type ('fr' or 'en'), the messages table keyed by dotted ids such as
 * 'theme.title', the MessageKey type (the valid ids, so a typo is caught at build time), and t, the
 * function that returns the text for a key in the chosen language.
 * Gotcha: use typographic apostrophes and Québec French spelling in the French strings, as the
 * rest of the product does.
 */
export type Locale = 'fr' | 'en';

export const messages = {
  fr: {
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
  en: {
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
} as const;

export type MessageKey = keyof (typeof messages)['fr'];

export const t = (locale: Locale, key: MessageKey): string => messages[locale][key];
