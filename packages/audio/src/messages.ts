/**
 * messages.ts: French and English text for the audio mixer and settings
 * Every label in the mixer and the sound settings page lives here, in French and English.
 * MSG maps a short key (mute, equaliser, music and so on) to both languages, so no component hardcodes a word.
 * detectLang() reads the lang attribute of the html element and answers "fr" or "en", so the text follows the site.
 * The t() helper returns the text for a key in the chosen language, and MsgKey gives the type checker the list of keys.
 * Add a key in both languages at once, or one of the two interfaces will show a blank label.
 */

export type Lang = 'fr' | 'en';

export const MSG = {
  mixer: { fr: 'Console de mixage', en: 'Mixer' },
  main: { fr: 'Principal', en: 'Main' },
  sfx: { fr: 'Effets', en: 'SFX' },
  music: { fr: 'Musique', en: 'Music' },
  narrator: { fr: 'Narrateur', en: 'Narrator' },
  mute: { fr: 'Couper le son', en: 'Mute' },
  unmute: { fr: 'Rétablir le son', en: 'Unmute' },
  volume: { fr: 'Volume', en: 'Volume' },
  eq: { fr: 'Égaliseur', en: 'EQ' },
  low: { fr: 'Graves', en: 'Low' },
  mid: { fr: 'Médiums', en: 'Mid' },
  high: { fr: 'Aigus', en: 'High' },
  reverb: { fr: 'Réverbération', en: 'Reverb' },
  echo: { fr: 'Écho', en: 'Echo' },
  send: { fr: 'Départ', en: 'Send' },
  sendTo: { fr: 'Départ vers', en: 'Send to' },
  routeMain: { fr: 'Vers le principal', en: 'To main' },
  effect: { fr: 'Effet', en: 'Effect' },
  returnLevel: { fr: 'Retour', en: 'Return' },
  time: { fr: 'Durée', en: 'Time' },
  sends: { fr: 'Départs d’effets', en: 'Effect sends' },
  spectrogram: { fr: 'Spectrogramme', en: 'Spectrogram' },
  peakReset: { fr: 'Crête (cliquer pour remettre à zéro)', en: 'Peak (click to reset)' },
  freq: { fr: 'Fréquence', en: 'Frequency' },
  gain: { fr: 'Gain', en: 'Gain' },
  quality: { fr: 'Q', en: 'Q' },
  band: { fr: 'Bande', en: 'Band' },
  waitingAudio: { fr: 'En attente de son', en: 'Waiting for sound' },
  mix: { fr: 'Dosage', en: 'Mix' },
  room: { fr: 'Salle', en: 'Room' },
  sync: { fr: 'Synchro rythmique', en: 'Rhythm sync' },
  off: { fr: 'Aucune', en: 'Off' },
  bar: { fr: 'Mesure', en: 'Bar' },
  tempo: { fr: 'Tempo', en: 'Tempo' },
  source: { fr: 'Source des effets', en: 'SFX source' },
  synth: { fr: 'Générés', en: 'Generated' },
  samples: { fr: 'Échantillons', en: 'Samples' },
  duck: { fr: 'Baisser pendant la narration', en: 'Duck while narrating' },
  play: { fr: 'Lire la musique', en: 'Play music' },
  stop: { fr: 'Arrêter la musique', en: 'Stop music' },
  metronome: { fr: 'Métronome', en: 'Metronome' },
  style: { fr: 'Style', en: 'Style' },
  chill: { fr: 'Détente', en: 'Chill' },
  ambient: { fr: 'Ambiance', en: 'Ambient' },
  pulse: { fr: 'Pulsation', en: 'Pulse' },
  reset: { fr: 'Réinitialiser', en: 'Reset' },
} as const;

export type MsgKey = keyof typeof MSG;

export function detectLang(): Lang {
  if (typeof document === 'undefined') return 'en';
  return document.documentElement.lang.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export const t = (key: MsgKey, lang: Lang) => MSG[key][lang];
