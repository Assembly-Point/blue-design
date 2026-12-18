/**
 * catalog.ts: French and English text for everything adaptive performance says to the user
 *
 * Context: every label, reason and value shown by the performance panel and the Undo toast is a key
 * of one catalog declared with defineMessages from @blue-design/i18n and registered for the parity test.
 * The language follows the app's I18nProvider (currentLocale outside React).
 * Keys: Adaptive.Panel.* for the panel, Adaptive.Toast.* for the Undo toast, Adaptive.Badge.* and
 * Adaptive.Button.* for the top-bar chip and button. Signal, effect and reason texts are built from
 * their camelCase id in PascalCase ({v} is the measured value).
 * Keep the French natural (Quebec style) and check any new string with a native speaker.
 */
import {
  currentLocale,
  defineMessages,
  type Locale,
  registerCatalog,
  translate,
} from '@blue-design/i18n/core';
import type { AutoChange, EffectKey, PerfMode, Signal, SignalId } from './types';

export type Lang = Locale;

export const adaptiveMessages = registerCatalog(
  'adaptive',
  defineMessages(
    {
      'Adaptive.Panel.Title': 'Performance adaptative',
      'Adaptive.Panel.Mode.Label': 'Mode',
      'Adaptive.Panel.Mode.Auto.Title': 'Auto',
      'Adaptive.Panel.Mode.Full.Title': 'Complet',
      'Adaptive.Toast.Mode.Full.Title': 'Complet',
      'Adaptive.Panel.Mode.Balanced.Title': 'Équilibré',
      'Adaptive.Toast.Mode.Balanced.Title': 'Équilibré',
      'Adaptive.Panel.Mode.Economy.Title': 'Économie',
      'Adaptive.Toast.Mode.Economy.Title': 'Économie',
      'Adaptive.Badge.Economy.Title': 'Économie',
      'Adaptive.Panel.Mode.Full.Description': 'Tous les effets',
      'Adaptive.Panel.Mode.Balanced.Description': 'Effets allégés',
      'Adaptive.Panel.Mode.Economy.Description': 'Le minimum pour économiser',
      'Adaptive.Panel.Heading.ChosenByYou.Description': 'Votre choix',
      'Adaptive.Panel.Heading.ChosenAuto.Description': 'Choisi automatiquement',
      'Adaptive.Panel.Fps.Label': 'Images par seconde',
      'Adaptive.Panel.Fps.Measuring.Loading': 'Mesure en cours',
      'Adaptive.Panel.Signals.Title': 'Signaux de l’appareil',
      'Adaptive.Panel.Effects.Title': 'Effets réduits en économie',
      'Adaptive.Panel.Why.Title': 'Pourquoi le mode économie ?',
      'Adaptive.Panel.Why.Empty': 'Rien ne le justifie : l’appareil va bien.',
      'Adaptive.Panel.Why.ByYou.Description': 'Vous l’avez choisi.',
      'Adaptive.Panel.Reset.Action': 'Réinitialiser',
      'Adaptive.Panel.Undo.Action': 'Annuler',
      'Adaptive.Toast.Undo.Action': 'Annuler',
      'Adaptive.Panel.Undo.Switched.Title': 'Passé en mode',
      'Adaptive.Toast.Switched.Title': 'Performance : passage au mode {v}',
      'Adaptive.Panel.Simulate.Label': 'Simuler un appareil faible',
      'Adaptive.Panel.Simulate.Weak.Action': 'Appareil faible',
      'Adaptive.Panel.Simulate.Normal.Action': 'Appareil normal',
      'Adaptive.Panel.Simulate.Weak.Description': '2 Go de mémoire, batterie à 15 %, réseau 2G',
      'Adaptive.Button.Open.Label': 'Performance adaptative',
      'Adaptive.Panel.Close.Action': 'Fermer',
      'Adaptive.Badge.Label': 'Mode économie actif',
      'Adaptive.Panel.Signals.Value.Ok': 'Bon',
      'Adaptive.Panel.Signals.Value.Unknown': 'Inconnu',
      'Adaptive.Panel.Effects.Motion.Label': 'Animations et transitions',
      'Adaptive.Panel.Effects.Blur.Label': 'Flou d’arrière-plan',
      'Adaptive.Panel.Effects.Shadows.Label': 'Ombres',
      'Adaptive.Panel.Effects.Three.Label': 'Rendu 3D allégé',
      'Adaptive.Panel.Effects.Charts.Label': 'Animations des graphiques',
      'Adaptive.Panel.Effects.Polling.Label': 'Rafraîchissement moins fréquent',
      'Adaptive.Panel.Signals.Memory.Title': 'Mémoire',
      'Adaptive.Panel.Signals.Cores.Title': 'Cœurs',
      'Adaptive.Panel.Signals.Battery.Title': 'Batterie',
      'Adaptive.Panel.Signals.SaveData.Title': 'Économiseur de données',
      'Adaptive.Panel.Signals.Network.Title': 'Réseau',
      'Adaptive.Panel.Signals.Motion.Title': 'Mouvement réduit',
      'Adaptive.Panel.Signals.Data.Title': 'Données réduites',
      'Adaptive.Panel.Signals.Gpu.Title': 'Puce graphique',
      'Adaptive.Panel.Signals.Fps.Title': 'Fluidité',
      'Adaptive.Panel.Signals.LongFrames.Title': 'Images lentes',
      'Adaptive.Panel.Signals.Thermal.Title': 'Chauffe',
      'Adaptive.Panel.Signals.Memory.Reason.Description': 'Mémoire faible ({v} Go)',
      'Adaptive.Panel.Signals.Cores.Reason.Description': 'Peu de cœurs ({v})',
      'Adaptive.Panel.Signals.Battery.Reason.Description': 'Économie de batterie ({v} %)',
      'Adaptive.Panel.Signals.SaveData.Reason.Description': 'Économiseur de données activé',
      'Adaptive.Panel.Signals.Network.Reason.Description': 'Connexion lente ({v})',
      'Adaptive.Panel.Signals.Motion.Reason.Description': 'Mouvement réduit demandé',
      'Adaptive.Panel.Signals.Data.Reason.Description': 'Données réduites demandées',
      'Adaptive.Panel.Signals.Gpu.Reason.Description': 'Puce graphique modeste',
      'Adaptive.Panel.Signals.Fps.Reason.Description': 'Faible fluidité ({v} i/s)',
      'Adaptive.Panel.Signals.LongFrames.Reason.Description': 'Beaucoup d’images lentes ({v} %)',
      'Adaptive.Panel.Signals.Thermal.Reason.Description':
        'Faible fluidité depuis {v} s, l’appareil chauffe peut-être',
      'Adaptive.Panel.Signals.Memory.Value.Label': '{v} Go',
      'Adaptive.Panel.Signals.Battery.Value.Label': '{v} %',
      'Adaptive.Panel.Signals.Fps.Value.Label': '{v} i/s',
      'Adaptive.Panel.Signals.LongFrames.Value.Label': '{v} %',
      'Adaptive.Panel.Signals.Thermal.Value.Label': '{v} s',
    },
    {
      'Adaptive.Panel.Title': 'Adaptive performance',
      'Adaptive.Panel.Mode.Label': 'Mode',
      'Adaptive.Panel.Mode.Auto.Title': 'Auto',
      'Adaptive.Panel.Mode.Full.Title': 'Full',
      'Adaptive.Toast.Mode.Full.Title': 'Full',
      'Adaptive.Panel.Mode.Balanced.Title': 'Balanced',
      'Adaptive.Toast.Mode.Balanced.Title': 'Balanced',
      'Adaptive.Panel.Mode.Economy.Title': 'Economy',
      'Adaptive.Toast.Mode.Economy.Title': 'Economy',
      'Adaptive.Badge.Economy.Title': 'Economy',
      'Adaptive.Panel.Mode.Full.Description': 'All effects',
      'Adaptive.Panel.Mode.Balanced.Description': 'Lighter effects',
      'Adaptive.Panel.Mode.Economy.Description': 'The minimum, to save power',
      'Adaptive.Panel.Heading.ChosenByYou.Description': 'Your choice',
      'Adaptive.Panel.Heading.ChosenAuto.Description': 'Chosen automatically',
      'Adaptive.Panel.Fps.Label': 'Frames per second',
      'Adaptive.Panel.Fps.Measuring.Loading': 'Measuring',
      'Adaptive.Panel.Signals.Title': 'Device signals',
      'Adaptive.Panel.Effects.Title': 'Effects reduced in economy',
      'Adaptive.Panel.Why.Title': 'Why am I in economy mode?',
      'Adaptive.Panel.Why.Empty': 'Nothing calls for it: the device is fine.',
      'Adaptive.Panel.Why.ByYou.Description': 'You chose it.',
      'Adaptive.Panel.Reset.Action': 'Reset',
      'Adaptive.Panel.Undo.Action': 'Undo',
      'Adaptive.Toast.Undo.Action': 'Undo',
      'Adaptive.Panel.Undo.Switched.Title': 'Switched to',
      'Adaptive.Toast.Switched.Title': 'Performance switched to {v}',
      'Adaptive.Panel.Simulate.Label': 'Simulate a weak device',
      'Adaptive.Panel.Simulate.Weak.Action': 'Weak device',
      'Adaptive.Panel.Simulate.Normal.Action': 'Normal device',
      'Adaptive.Panel.Simulate.Weak.Description': '2 GB memory, 15% battery, 2G network',
      'Adaptive.Button.Open.Label': 'Adaptive performance',
      'Adaptive.Panel.Close.Action': 'Close',
      'Adaptive.Badge.Label': 'Economy mode on',
      'Adaptive.Panel.Signals.Value.Ok': 'Fine',
      'Adaptive.Panel.Signals.Value.Unknown': 'Unknown',
      'Adaptive.Panel.Effects.Motion.Label': 'Animations and transitions',
      'Adaptive.Panel.Effects.Blur.Label': 'Background blur',
      'Adaptive.Panel.Effects.Shadows.Label': 'Shadows',
      'Adaptive.Panel.Effects.Three.Label': 'Lighter 3D rendering',
      'Adaptive.Panel.Effects.Charts.Label': 'Chart animations',
      'Adaptive.Panel.Effects.Polling.Label': 'Less frequent refresh',
      'Adaptive.Panel.Signals.Memory.Title': 'Memory',
      'Adaptive.Panel.Signals.Cores.Title': 'Cores',
      'Adaptive.Panel.Signals.Battery.Title': 'Battery',
      'Adaptive.Panel.Signals.SaveData.Title': 'Data saver',
      'Adaptive.Panel.Signals.Network.Title': 'Network',
      'Adaptive.Panel.Signals.Motion.Title': 'Reduced motion',
      'Adaptive.Panel.Signals.Data.Title': 'Reduced data',
      'Adaptive.Panel.Signals.Gpu.Title': 'Graphics chip',
      'Adaptive.Panel.Signals.Fps.Title': 'Smoothness',
      'Adaptive.Panel.Signals.LongFrames.Title': 'Slow frames',
      'Adaptive.Panel.Signals.Thermal.Title': 'Heat',
      'Adaptive.Panel.Signals.Memory.Reason.Description': 'Low memory ({v} GB)',
      'Adaptive.Panel.Signals.Cores.Reason.Description': 'Few processor cores ({v})',
      'Adaptive.Panel.Signals.Battery.Reason.Description': 'Battery saver ({v}%)',
      'Adaptive.Panel.Signals.SaveData.Reason.Description': 'Data saver is on',
      'Adaptive.Panel.Signals.Network.Reason.Description': 'Slow connection ({v})',
      'Adaptive.Panel.Signals.Motion.Reason.Description': 'Reduced motion requested',
      'Adaptive.Panel.Signals.Data.Reason.Description': 'Reduced data requested',
      'Adaptive.Panel.Signals.Gpu.Reason.Description': 'Modest graphics chip',
      'Adaptive.Panel.Signals.Fps.Reason.Description': 'Low frame rate ({v} fps)',
      'Adaptive.Panel.Signals.LongFrames.Reason.Description': 'Many slow frames ({v}%)',
      'Adaptive.Panel.Signals.Thermal.Reason.Description':
        'Low fps for {v} s, the device may be hot',
      'Adaptive.Panel.Signals.Memory.Value.Label': '{v} GB',
      'Adaptive.Panel.Signals.Battery.Value.Label': '{v}%',
      'Adaptive.Panel.Signals.Fps.Value.Label': '{v} fps',
      'Adaptive.Panel.Signals.LongFrames.Value.Label': '{v}%',
      'Adaptive.Panel.Signals.Thermal.Value.Label': '{v} s',
    },
  ),
);

export type MsgKey = keyof typeof adaptiveMessages.fr;

export const currentLang = currentLocale;

/** One string of this catalog in a language (the current one by default). */
export const msg = (key: MsgKey, lang: Lang = currentLocale(), v?: string | number): string =>
  translate(adaptiveMessages, lang, key, v === undefined ? undefined : { v });

/** PascalCase segment for a key built from a camelCase id: 'saveData' becomes 'SaveData'. */
const pascal = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export const effectLabel = (k: EffectKey, lang: Lang = currentLocale()): string =>
  msg(`Adaptive.Panel.Effects.${pascal(k)}.Label` as MsgKey, lang);

export const signalName = (id: SignalId, lang: Lang = currentLocale()): string =>
  msg(`Adaptive.Panel.Signals.${pascal(id)}.Title` as MsgKey, lang);

export const modeName = (m: PerfMode, lang: Lang = currentLocale()): string =>
  msg(`Adaptive.Panel.Mode.${pascal(m)}.Title` as MsgKey, lang);

/** Plain-language reason for one signal: 'Low memory (2 GB)', 'Battery saver (15 %)', 'Slow connection'. */
export const reasonText = (s: Signal, lang: Lang = currentLocale()): string =>
  msg(`Adaptive.Panel.Signals.${pascal(s.id)}.Reason.Description` as MsgKey, lang, s.value ?? '');

/** Value shown next to a signal in the panel (also for fine ones). */
export function valueText(s: Signal, lang: Lang = currentLocale()): string {
  if (s.value === null || s.value === '')
    return s.weight > 0 ? reasonText(s, lang) : msg('Adaptive.Panel.Signals.Value.Unknown', lang);
  switch (s.id) {
    case 'memory':
    case 'battery':
    case 'fps':
    case 'longFrames':
    case 'thermal':
      return msg(`Adaptive.Panel.Signals.${pascal(s.id)}.Value.Label` as MsgKey, lang, s.value);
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
    title: msg(
      'Adaptive.Toast.Switched.Title',
      lang,
      msg(`Adaptive.Toast.Mode.${pascal(c.to)}.Title` as MsgKey, lang).toLowerCase(),
    ),
    label: msg('Adaptive.Toast.Undo.Action', lang),
  };
}
