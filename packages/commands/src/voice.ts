/**
 * voice.ts: speech to text for the palette search box, using the Web Speech API.
 * speechRecognition() feature-detects the browser constructor and returns null when there is none
 * (Firefox, most desktop WebViews), so the mic button is hidden there instead of failing.
 * listenOnce() records one phrase and hands the text to onText, then calls onDone however it ends.
 * Gotcha: the browser asks for microphone permission on first use, and the audio goes to the browser's
 * own speech service, so nothing from this file is sent to our server.
 */

export interface SpeechResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start(): void;
  stop(): void;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/** The browser's recognizer constructor, or null when the Web Speech API is missing. */
export function speechRecognition(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Records one phrase. Returns a stop function, or null when voice input is not supported.
 * onText gets the trimmed transcript; empty results are ignored.
 */
export function listenOnce(
  lang: string,
  onText: (text: string) => void,
  onDone: () => void,
  Ctor: SpeechRecognitionCtor | null = speechRecognition(),
): (() => void) | null {
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = false;
  rec.continuous = false;
  rec.onresult = (e) => {
    const text = Array.from(e.results)
      .map((r) => (r[0]?.transcript ?? '').trim())
      .filter(Boolean)
      .join(' ');
    if (text) onText(text);
  };
  rec.onend = onDone;
  rec.onerror = onDone;
  rec.start();
  return () => rec.stop();
}
