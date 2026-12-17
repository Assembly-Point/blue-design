/**
 * catalog.ts: French and English text for the audio mixer and settings
 * Every label in the mixer and the sound settings page lives here, in French and English.
 * audioMessages maps a short key (mute, equaliser, music and so on) to both languages, so no component hardcodes a word.
 * detectLang() reads the lang attribute of the html element and answers "fr" or "en", so the text follows the site.
 * The t() helper returns the text for a key in the chosen language, and MsgKey gives the type checker the list of keys.
 * Add a key in both languages at once, or one of the two interfaces will show a blank label.
 */

import {
  currentLocale,
  defineMessages,
  type Locale,
  registerCatalog,
  translate,
} from '@apds/i18n/core';

export type Lang = Locale;

export const audioMessages = registerCatalog(
  'audio',
  defineMessages(
    {
      mixer: 'Console de mixage',
      main: 'Principal',
      sfx: 'Effets',
      music: 'Musique',
      narrator: 'Narrateur',
      mute: 'Couper le son',
      unmute: 'Rétablir le son',
      volume: 'Volume',
      eq: 'Égaliseur',
      low: 'Graves',
      mid: 'Médiums',
      high: 'Aigus',
      reverb: 'Réverbération',
      mix: 'Dosage',
      room: 'Salle',
      sync: 'Synchro rythmique',
      off: 'Aucune',
      bar: 'Mesure',
      tempo: 'Tempo',
      source: 'Source des effets',
      synth: 'Générés',
      samples: 'Échantillons',
      duck: 'Baisser pendant la narration',
      play: 'Lire la musique',
      stop: 'Arrêter la musique',
      metronome: 'Métronome',
      style: 'Style',
      chill: 'Détente',
      ambient: 'Ambiance',
      pulse: 'Pulsation',
      reset: 'Réinitialiser',
      preview: 'Écouter',
      echo: 'Écho',
      send: 'Départ',
      sendTo: 'Départ vers',
      routeMain: 'Vers le principal',
      effect: 'Effet',
      returnLevel: 'Retour',
      time: 'Durée',
      sends: 'Départs d’effets',
      routing: 'Routage',
      spectrogram: 'Spectrogramme',
      peakReset: 'Crête (cliquer pour remettre à zéro)',
      freq: 'Fréquence',
      gain: 'Gain',
      quality: 'Q',
      band: 'Bande',
      waitingAudio: 'En attente de son',
    },
    {
      mixer: 'Mixer',
      main: 'Main',
      sfx: 'SFX',
      music: 'Music',
      narrator: 'Narrator',
      mute: 'Mute',
      unmute: 'Unmute',
      volume: 'Volume',
      eq: 'EQ',
      low: 'Low',
      mid: 'Mid',
      high: 'High',
      reverb: 'Reverb',
      mix: 'Mix',
      room: 'Room',
      sync: 'Rhythm sync',
      off: 'Off',
      bar: 'Bar',
      tempo: 'Tempo',
      source: 'SFX source',
      synth: 'Generated',
      samples: 'Samples',
      duck: 'Duck while narrating',
      play: 'Play music',
      stop: 'Stop music',
      metronome: 'Metronome',
      style: 'Style',
      chill: 'Chill',
      ambient: 'Ambient',
      pulse: 'Pulse',
      reset: 'Reset',
      preview: 'Preview',
      echo: 'Echo',
      send: 'Send',
      sendTo: 'Send to',
      routeMain: 'To main',
      effect: 'Effect',
      returnLevel: 'Return',
      time: 'Time',
      sends: 'Effect sends',
      routing: 'Routing',
      spectrogram: 'Spectrogram',
      peakReset: 'Peak (click to reset)',
      freq: 'Frequency',
      gain: 'Gain',
      quality: 'Q',
      band: 'Band',
      waitingAudio: 'Waiting for sound',
    },
  ),
);

export type MsgKey = keyof typeof audioMessages.fr;

/** The page language (the app's I18nProvider), for components that take no lang prop. */
export const detectLang = currentLocale;

export const t = (key: MsgKey, lang: Lang) => translate(audioMessages, lang, key);
