/**
 * index.ts: the public door of @blue-design/audio
 * Apps import the audio system from this file, so it defines what the package promises to keep stable.
 * It re-exports the React-free core, the hooks, the mixer and the settings page, plus the French and English messages.
 * Anything not listed here is internal and may change without notice, so keep app code on these names.
 * When you add a public piece, export it here, or no app can reach it.
 */

export { AudioSettingsPage } from './AudioSettingsPage';
export { audioMessages, type Lang } from './catalog';
export * from './core';
export { getAudio, useAudioEvent, useAudioSettings, useUiSounds } from './hooks';
export { MicrophonePanel, useMic } from './MicrophonePanel';
export { AudioMixer } from './Mixer';
export { SpeechButton, type SpeechButtonProps, speechLabels } from './SpeechButton';
export {
  browserSpeechEnv,
  createRecognizer,
  type Recognizer,
  type RecognizerOptions,
  type SpeechEnv,
  type SpeechErrorCode,
  type SpeechEvents,
  type SpeechEventType,
  speechLocale,
} from './speech';
export {
  type SpeechState,
  type UseSpeechOptions,
  useSpeechRecognition,
} from './useSpeechRecognition';
