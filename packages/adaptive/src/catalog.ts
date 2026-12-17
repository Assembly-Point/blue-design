/**
 * catalog.ts: French and English text for everything adaptive performance says to the user
 *
 * Context: every label, reason and value shown by the performance panel and the Undo toast is a key
 * of one catalog declared with defineMessages from @apds/i18n and registered for the parity test.
 * The language follows the app's I18nProvider (currentLocale outside React).
 * Keys: plain names for panel text, effect.* for effect toggles, signal.* for signals, reason.* and
 * value.* for the sentences built from a signal ({v} is the measured value).
 * Keep the French natural (Quebec style) and check any new string with a native speaker.
 */
import {
  currentLocale,
  defineMessages,
  type Locale,
  registerCatalog,
  translate,
} from '@apds/i18n/core';
import type { AutoChange, EffectKey, PerfMode, Signal, SignalId } from './types';

export type Lang = Locale;

export const adaptiveMessages = registerCatalog(
  'adaptive',
  defineMessages(
    {
      title: 'Performance adaptative',
      mode: 'Mode',
      auto: 'Auto',
      full: 'Complet',
      balanced: 'Équilibré',
      economy: 'Économie',
      fullNote: 'Tous les effets',
      balancedNote: 'Effets allégés',
      economyNote: 'Le minimum pour économiser',
      chosenByYou: 'Votre choix',
      chosenAuto: 'Choisi automatiquement',
      fps: 'Images par seconde',
      measuring: 'Mesure en cours',
      signals: 'Signaux de l’appareil',
      effects: 'Effets réduits en économie',
      why: 'Pourquoi le mode économie ?',
      whyNone: 'Rien ne le justifie : l’appareil va bien.',
      whyYou: 'Vous l’avez choisi.',
      reset: 'Réinitialiser',
      undo: 'Annuler',
      switched: 'Passé en mode',
      simulate: 'Simuler un appareil faible',
      weak: 'Appareil faible',
      normal: 'Appareil normal',
      simNote: '2 Go de mémoire, batterie à 15 %, réseau 2G',
      open: 'Performance adaptative',
      badge: 'Mode économie actif',
      ok: 'Bon',
      unknown: 'Inconnu',
      'effect.motion': 'Animations et transitions',
      'effect.blur': 'Flou d’arrière-plan',
      'effect.shadows': 'Ombres',
      'effect.three': 'Rendu 3D allégé',
      'effect.charts': 'Animations des graphiques',
      'effect.polling': 'Rafraîchissement moins fréquent',
      'signal.memory': 'Mémoire',
      'signal.cores': 'Cœurs',
      'signal.battery': 'Batterie',
      'signal.saveData': 'Économiseur de données',
      'signal.network': 'Réseau',
      'signal.motion': 'Mouvement réduit',
      'signal.data': 'Données réduites',
      'signal.gpu': 'Puce graphique',
      'signal.fps': 'Fluidité',
      'signal.longFrames': 'Images lentes',
      'signal.thermal': 'Chauffe',
      'reason.memory': 'Mémoire faible ({v} Go)',
      'reason.cores': 'Peu de cœurs ({v})',
      'reason.battery': 'Économie de batterie ({v} %)',
      'reason.saveData': 'Économiseur de données activé',
      'reason.network': 'Connexion lente ({v})',
      'reason.motion': 'Mouvement réduit demandé',
      'reason.data': 'Données réduites demandées',
      'reason.gpu': 'Puce graphique modeste',
      'reason.fps': 'Faible fluidité ({v} i/s)',
      'reason.longFrames': 'Beaucoup d’images lentes ({v} %)',
      'reason.thermal': 'Faible fluidité depuis {v} s, l’appareil chauffe peut-être',
      'value.memory': '{v} Go',
      'value.battery': '{v} %',
      'value.fps': '{v} i/s',
      'value.longFrames': '{v} %',
      'value.thermal': '{v} s',
    },
    {
      title: 'Adaptive performance',
      mode: 'Mode',
      auto: 'Auto',
      full: 'Full',
      balanced: 'Balanced',
      economy: 'Economy',
      fullNote: 'All effects',
      balancedNote: 'Lighter effects',
      economyNote: 'The minimum, to save power',
      chosenByYou: 'Your choice',
      chosenAuto: 'Chosen automatically',
      fps: 'Frames per second',
      measuring: 'Measuring',
      signals: 'Device signals',
      effects: 'Effects reduced in economy',
      why: 'Why am I in economy mode?',
      whyNone: 'Nothing calls for it: the device is fine.',
      whyYou: 'You chose it.',
      reset: 'Reset',
      undo: 'Undo',
      switched: 'Switched to',
      simulate: 'Simulate a weak device',
      weak: 'Weak device',
      normal: 'Normal device',
      simNote: '2 GB memory, 15% battery, 2G network',
      open: 'Adaptive performance',
      badge: 'Economy mode on',
      ok: 'Fine',
      unknown: 'Unknown',
      'effect.motion': 'Animations and transitions',
      'effect.blur': 'Background blur',
      'effect.shadows': 'Shadows',
      'effect.three': 'Lighter 3D rendering',
      'effect.charts': 'Chart animations',
      'effect.polling': 'Less frequent refresh',
      'signal.memory': 'Memory',
      'signal.cores': 'Cores',
      'signal.battery': 'Battery',
      'signal.saveData': 'Data saver',
      'signal.network': 'Network',
      'signal.motion': 'Reduced motion',
      'signal.data': 'Reduced data',
      'signal.gpu': 'Graphics chip',
      'signal.fps': 'Smoothness',
      'signal.longFrames': 'Slow frames',
      'signal.thermal': 'Heat',
      'reason.memory': 'Low memory ({v} GB)',
      'reason.cores': 'Few processor cores ({v})',
      'reason.battery': 'Battery saver ({v}%)',
      'reason.saveData': 'Data saver is on',
      'reason.network': 'Slow connection ({v})',
      'reason.motion': 'Reduced motion requested',
      'reason.data': 'Reduced data requested',
      'reason.gpu': 'Modest graphics chip',
      'reason.fps': 'Low frame rate ({v} fps)',
      'reason.longFrames': 'Many slow frames ({v}%)',
      'reason.thermal': 'Low fps for {v} s, the device may be hot',
      'value.memory': '{v} GB',
      'value.battery': '{v}%',
      'value.fps': '{v} fps',
      'value.longFrames': '{v}%',
      'value.thermal': '{v} s',
    },
  ),
);

export type MsgKey = keyof typeof adaptiveMessages.fr;

export const currentLang = currentLocale;

/** One string of this catalog in a language (the current one by default). */
export const msg = (key: MsgKey, lang: Lang = currentLocale(), v?: string | number): string =>
  translate(adaptiveMessages, lang, key, v === undefined ? undefined : { v });

export const effectLabel = (k: EffectKey, lang: Lang = currentLocale()): string =>
  msg(`effect.${k}` as MsgKey, lang);

export const signalName = (id: SignalId, lang: Lang = currentLocale()): string =>
  msg(`signal.${id}` as MsgKey, lang);

export const modeName = (m: PerfMode, lang: Lang = currentLocale()): string => msg(m, lang);

/** Plain-language reason for one signal: 'Low memory (2 GB)', 'Battery saver (15 %)', 'Slow connection'. */
export const reasonText = (s: Signal, lang: Lang = currentLocale()): string =>
  msg(`reason.${s.id}` as MsgKey, lang, s.value ?? '');

/** Value shown next to a signal in the panel (also for fine ones). */
export function valueText(s: Signal, lang: Lang = currentLocale()): string {
  if (s.value === null || s.value === '')
    return s.weight > 0 ? reasonText(s, lang) : msg('unknown', lang);
  switch (s.id) {
    case 'memory':
    case 'battery':
    case 'fps':
    case 'longFrames':
    case 'thermal':
      return msg(`value.${s.id}` as MsgKey, lang, s.value);
    case 'gpu':
      return String(s.value)
        .replace(/^ANGLE \(|\)$/g, '')
        .slice(0, 40);
    default:
      return String(s.value);
  }
}

export function switchedText(
  c: AutoChange,
  lang: Lang = currentLocale(),
): { title: string; label: string } {
  return {
    title: `${msg('switched', lang)} ${modeName(c.to, lang).toLowerCase()}`,
    label: msg('undo', lang),
  };
}
