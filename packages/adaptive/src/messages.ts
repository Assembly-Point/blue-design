/**
 * messages.ts: French and English text for everything adaptive performance says to the user
 * Every label, reason and value shown by the performance panel and the Undo toast lives here, in two languages.
 * currentLang() reads the lang attribute of the html element, so the text follows the site language without a setting of its own.
 * MSG holds the names of the three modes, EFFECT_LABEL names each effect toggle and SIGNAL_NAME names each signal.
 * reasonText, valueText and switchedText turn a signal or a change into a readable sentence for the panel and the toast.
 * Keep the French natural (Quebec style) and check any new string with a native speaker.
 */

import type { AutoChange, EffectKey, PerfMode, Signal, SignalId } from './types';

export type Lang = 'fr' | 'en';
type Pair = { fr: string; en: string };

const NB = ' ';

export function currentLang(): Lang {
  if (typeof document === 'undefined') return 'en';
  return document.documentElement.lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export const MSG = {
  title: { fr: 'Performance adaptative', en: 'Adaptive performance' },
  mode: { fr: 'Mode', en: 'Mode' },
  auto: { fr: 'Auto', en: 'Auto' },
  full: { fr: 'Complet', en: 'Full' },
  balanced: { fr: 'Équilibré', en: 'Balanced' },
  economy: { fr: 'Économie', en: 'Economy' },
  fullNote: { fr: 'Tous les effets', en: 'All effects' },
  balancedNote: { fr: 'Effets allégés', en: 'Lighter effects' },
  economyNote: { fr: 'Le minimum pour économiser', en: 'The minimum, to save power' },
  chosenByYou: { fr: 'Votre choix', en: 'Your choice' },
  chosenAuto: { fr: 'Choisi automatiquement', en: 'Chosen automatically' },
  fps: { fr: 'Images par seconde', en: 'Frames per second' },
  measuring: { fr: 'Mesure en cours', en: 'Measuring' },
  signals: { fr: 'Signaux de l’appareil', en: 'Device signals' },
  effects: { fr: 'Effets réduits en économie', en: 'Effects reduced in economy' },
  why: { fr: 'Pourquoi le mode économie ?', en: 'Why am I in economy mode?' },
  whyNone: {
    fr: 'Rien ne le justifie : l’appareil va bien.',
    en: 'Nothing calls for it: the device is fine.',
  },
  whyYou: { fr: 'Vous l’avez choisi.', en: 'You chose it.' },
  reset: { fr: 'Réinitialiser', en: 'Reset' },
  undo: { fr: 'Annuler', en: 'Undo' },
  switched: { fr: 'Passé en mode', en: 'Switched to' },
  simulate: { fr: 'Simuler un appareil faible', en: 'Simulate a weak device' },
  weak: { fr: 'Appareil faible', en: 'Weak device' },
  normal: { fr: 'Appareil normal', en: 'Normal device' },
  simNote: {
    fr: '2 Go de mémoire, batterie à 15 %, réseau 2G',
    en: '2 GB memory, 15% battery, 2G network',
  },
  open: { fr: 'Performance adaptative', en: 'Adaptive performance' },
  badge: { fr: 'Mode économie actif', en: 'Economy mode on' },
  ok: { fr: 'Bon', en: 'Fine' },
  unknown: { fr: 'Inconnu', en: 'Unknown' },
} satisfies Record<string, Pair>;

export const EFFECT_LABEL: Record<EffectKey, Pair> = {
  motion: { fr: 'Animations et transitions', en: 'Animations and transitions' },
  blur: { fr: 'Flou d’arrière-plan', en: 'Background blur' },
  shadows: { fr: 'Ombres', en: 'Shadows' },
  three: { fr: 'Rendu 3D allégé', en: 'Lighter 3D rendering' },
  charts: { fr: 'Animations des graphiques', en: 'Chart animations' },
  polling: { fr: 'Rafraîchissement moins fréquent', en: 'Less frequent refresh' },
};

export const SIGNAL_NAME: Record<SignalId, Pair> = {
  memory: { fr: 'Mémoire', en: 'Memory' },
  cores: { fr: 'Cœurs', en: 'Cores' },
  battery: { fr: 'Batterie', en: 'Battery' },
  saveData: { fr: 'Économiseur de données', en: 'Data saver' },
  network: { fr: 'Réseau', en: 'Network' },
  motion: { fr: 'Mouvement réduit', en: 'Reduced motion' },
  data: { fr: 'Données réduites', en: 'Reduced data' },
  gpu: { fr: 'Puce graphique', en: 'Graphics chip' },
  fps: { fr: 'Fluidité', en: 'Smoothness' },
  longFrames: { fr: 'Images lentes', en: 'Slow frames' },
  thermal: { fr: 'Chauffe', en: 'Heat' },
};

export function t(p: Pair, lang: Lang = currentLang()): string {
  return p[lang];
}

export const modeName = (m: PerfMode, lang: Lang = currentLang()): string => MSG[m][lang];

/** Plain-language reason for one signal: 'Low memory (2 GB)', 'Battery saver (15 %)', 'Slow connection'. */
export function reasonText(s: Signal, lang: Lang = currentLang()): string {
  const fr = lang === 'fr';
  const v = s.value;
  switch (s.id) {
    case 'memory':
      return fr ? `Mémoire faible (${v}${NB}Go)` : `Low memory (${v} GB)`;
    case 'cores':
      return fr ? `Peu de cœurs (${v})` : `Few processor cores (${v})`;
    case 'battery':
      return fr ? `Économie de batterie (${v}${NB}%)` : `Battery saver (${v}%)`;
    case 'saveData':
      return fr ? 'Économiseur de données activé' : 'Data saver is on';
    case 'network':
      return fr ? `Connexion lente (${v})` : `Slow connection (${v})`;
    case 'motion':
      return fr ? 'Mouvement réduit demandé' : 'Reduced motion requested';
    case 'data':
      return fr ? 'Données réduites demandées' : 'Reduced data requested';
    case 'gpu':
      return fr ? 'Puce graphique modeste' : 'Modest graphics chip';
    case 'fps':
      return fr ? `Faible fluidité (${v}${NB}i/s)` : `Low frame rate (${v} fps)`;
    case 'longFrames':
      return fr ? `Beaucoup d’images lentes (${v}${NB}%)` : `Many slow frames (${v}%)`;
    case 'thermal':
      return fr
        ? `Faible fluidité depuis ${v}${NB}s, l’appareil chauffe peut-être`
        : `Low fps for ${v} s, the device may be hot`;
  }
}

/** Value shown next to a signal in the panel (also for fine ones). */
export function valueText(s: Signal, lang: Lang = currentLang()): string {
  const fr = lang === 'fr';
  if (s.value === null || s.value === '')
    return s.weight > 0 ? reasonText(s, lang) : fr ? 'Inconnu' : 'Unknown';
  switch (s.id) {
    case 'memory':
      return `${s.value}${fr ? `${NB}Go` : ' GB'}`;
    case 'battery':
      return `${s.value}${fr ? `${NB}%` : '%'}`;
    case 'fps':
      return `${s.value} ${fr ? 'i/s' : 'fps'}`;
    case 'longFrames':
      return `${s.value}${fr ? `${NB}%` : '%'}`;
    case 'thermal':
      return `${s.value}${fr ? `${NB}s` : ' s'}`;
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
  lang: Lang = currentLang(),
): { title: string; label: string } {
  return {
    title: `${MSG.switched[lang]} ${modeName(c.to, lang).toLowerCase()}`,
    label: MSG.undo[lang],
  };
}
