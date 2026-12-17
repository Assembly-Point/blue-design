/**
 * hooks.ts: React hooks and the shared audio engine for components
 * This file is the bridge between the audio engine and React: components get sound state and events without touching the engine directly.
 * getAudio() returns the one app-wide engine, created only on first use so importing the package costs nothing.
 * useAudioSettings re-renders a component when the volume or mute state changes, using useSyncExternalStore.
 * useAudioEvent subscribes a component to an engine event and unsubscribes on unmount.
 * useUiSounds connects the engine to the page input events, so buttons play their sounds without extra code.
 */

import { useEffect, useSyncExternalStore } from 'react';
import { AudioEngine } from './engine';
import type { AudioSettings } from './settings';

let shared: AudioEngine | null = null;

/** The app-wide engine, created on first use so importing the package costs nothing. */
export function getAudio(): AudioEngine {
  if (!shared) shared = new AudioEngine();
  return shared;
}

export function useAudioSettings(engine: AudioEngine = getAudio()): AudioSettings {
  return useSyncExternalStore(engine.subscribe, engine.getSettings, engine.getSettings);
}

/** Subscribe a component to an engine event ("beat", "narrator:start", "ball:bounce"...). */
export function useAudioEvent(
  type: string,
  handler: (detail: unknown) => void,
  engine: AudioEngine = getAudio(),
) {
  useEffect(() => engine.on(type, handler), [engine, type, handler]);
}

/** Wire clicks, hovers, scrolls and typing to sound for the life of the component. */
export function useUiSounds(engine: AudioEngine = getAudio()) {
  useEffect(() => engine.attachDom(), [engine]);
}
