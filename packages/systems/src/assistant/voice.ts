/**
 * voice.ts: optional speech input (dictation) and spoken replies for the assistant, after consent
 *
 * Context: the assistant can listen to the person and read its answers aloud, which helps people who
 * cannot type easily. But a microphone and a speaker are personal, so nothing here starts without an
 * explicit yes from the person first. The browser speech APIs differ between browsers, so this file
 * also works out what the current browser can do.
 * What it implements: envFromWindow() reads the browser's speech recognition and speech synthesis
 * (including the WebKit prefixed name). canListen() and canSpeak() say whether each is available. The
 * VoiceLoad state (idle, loading, ready, unsupported) tells the UI what to show. ConsentError is thrown
 * when a voice action runs before consent was given.
 * Gotcha: "unsupported" is a normal state (some browsers have no speech API), so the UI hides the voice
 * buttons rather than showing an error.
 */
export type VoiceLoad = 'idle' | 'loading' | 'ready' | 'unsupported';

export interface VoiceEnv {
  SpeechRecognition?: new () => RecognitionLike;
  speechSynthesis?: { speak(u: unknown): void; cancel(): void };
  Utterance?: new (text: string) => { lang: string };
}
export interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult:
    | ((e: {
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal?: boolean }>;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
}

export function envFromWindow(w: Window & Record<string, unknown> = window as never): VoiceEnv {
  return {
    SpeechRecognition: (w.SpeechRecognition ??
      w.webkitSpeechRecognition) as VoiceEnv['SpeechRecognition'],
    speechSynthesis: w.speechSynthesis as VoiceEnv['speechSynthesis'],
    Utterance: (w as { SpeechSynthesisUtterance?: VoiceEnv['Utterance'] }).SpeechSynthesisUtterance,
  };
}

export const canListen = (e: VoiceEnv) => !!e.SpeechRecognition;
export const canSpeak = (e: VoiceEnv) => !!e.speechSynthesis && !!e.Utterance;

export class ConsentError extends Error {
  constructor() {
    super('Voice needs consent first');
    this.name = 'ConsentError';
  }
}

export interface Voice {
  readonly consented: boolean;
  readonly load: VoiceLoad;
  readonly canListen: boolean;
  readonly canSpeak: boolean;
  consent(onProgress?: (pct: number) => void): Promise<void>;
  revoke(): void;
  listen(
    lang: string,
    onText: (text: string, final: boolean) => void,
    onEnd: () => void,
  ): () => void;
  speak(text: string, lang: string): void;
  silence(): void;
}

/** `prepare` is where an app loads a heavier model; progress 0..100 feeds the load bar. */
export function createVoice(
  env: VoiceEnv,
  prepare?: (onProgress: (pct: number) => void) => Promise<void>,
): Voice {
  let consented = false;
  let load: VoiceLoad = canListen(env) || canSpeak(env) ? 'idle' : 'unsupported';
  return {
    get consented() {
      return consented;
    },
    get load() {
      return load;
    },
    canListen: canListen(env),
    canSpeak: canSpeak(env),
    async consent(onProgress) {
      if (load === 'unsupported') return;
      consented = true;
      load = 'loading';
      onProgress?.(0);
      await prepare?.((p) => onProgress?.(Math.max(0, Math.min(100, p))));
      onProgress?.(100);
      load = 'ready';
    },
    revoke() {
      consented = false;
      load = canListen(env) || canSpeak(env) ? 'idle' : 'unsupported';
      env.speechSynthesis?.cancel();
    },
    listen(lang, onText, onEnd) {
      if (!consented) throw new ConsentError();
      if (!env.SpeechRecognition) return () => undefined;
      const r = new env.SpeechRecognition();
      r.lang = lang;
      r.interimResults = true;
      r.onresult = (e) => {
        const last = e.results[e.results.length - 1];
        if (last?.[0]) onText(last[0].transcript, !!last.isFinal);
      };
      r.onend = onEnd;
      r.onerror = onEnd;
      r.start();
      return () => r.stop();
    },
    speak(text, lang) {
      if (!consented) throw new ConsentError();
      if (!env.speechSynthesis || !env.Utterance) return;
      const u = new env.Utterance(text);
      u.lang = lang;
      env.speechSynthesis.speak(u);
    },
    silence() {
      env.speechSynthesis?.cancel();
    },
  };
}
