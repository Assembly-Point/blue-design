/**
 * speech.ts: dictation (speech to text) through the browser's SpeechRecognition, for any app
 * The browser hears the microphone and returns words; this file turns that into typed events the apps can use.
 * createRecognizer() wraps SpeechRecognition (or the WebKit prefixed name) and emits interim words while they are
 * still being heard, final words once the browser has settled on them, errors, and end. Without the API it
 * reports supported false and start() returns false, so the UI can explain instead of showing a dead button.
 * The language follows the app: fr becomes fr-CA and en becomes en-CA, as in the vvd photo tools.
 * Gotcha: "not-allowed" means the person blocked the microphone; they must allow it in the browser before a retry works.
 * Gotcha: stop() lets the browser deliver what it heard (final results, then end); abort() drops it and is for unmount.
 */

import type { Lang } from './catalog';

export type SpeechErrorCode =
  'not-allowed' | 'no-speech' | 'audio-capture' | 'network' | 'aborted' | 'unknown';

/** What a recognizer tells its listeners. */
export interface SpeechEvents {
  /** Words still being heard (may be empty to clear the previous guess). */
  interim: string;
  /** Words the browser has settled on; append them, they are not repeated. */
  final: string;
  error: SpeechErrorCode;
  /** Listening is over, for any reason. */
  end: undefined;
}

export type SpeechEventType = keyof SpeechEvents;

/** The part of the browser's SpeechRecognition this module uses. */
export interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((e: {
        resultIndex?: number;
        results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
      }) => void)
    | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

export interface SpeechEnv {
  SpeechRecognition?: new () => RecognitionLike;
}

export interface Recognizer {
  readonly supported: boolean;
  readonly listening: boolean;
  /** Returns false when the browser has no dictation or it refused to start. */
  start(): boolean;
  /** Ends listening and delivers what was heard. */
  stop(): void;
  /** Ends listening at once and drops what was heard (use on unmount). */
  abort(): void;
  on<K extends SpeechEventType>(type: K, handler: (value: SpeechEvents[K]) => void): () => void;
}

export interface RecognizerOptions {
  lang: string;
  /** Keep listening across pauses. Off by default: one sentence per session. */
  continuous?: boolean;
  /** Injected in tests; defaults to the browser's own API. */
  env?: SpeechEnv;
}

/** The browser's dictation API, with the WebKit prefixed name as a fallback. */
export function browserSpeechEnv(w: Window & Record<string, unknown> = window as never): SpeechEnv {
  return {
    SpeechRecognition: (w.SpeechRecognition ??
      w.webkitSpeechRecognition) as SpeechEnv['SpeechRecognition'],
  };
}

/** The dictation language for an app locale: Canadian French or Canadian English. */
export function speechLocale(lang: Lang): string {
  return lang === 'en' ? 'en-CA' : 'fr-CA';
}

function errorCode(raw: string): SpeechErrorCode {
  if (raw === 'service-not-allowed') return 'not-allowed';
  switch (raw) {
    case 'not-allowed':
    case 'no-speech':
    case 'audio-capture':
    case 'network':
    case 'aborted':
      return raw;
    default:
      return 'unknown';
  }
}

export function createRecognizer(o: RecognizerOptions): Recognizer {
  const env = o.env ?? browserSpeechEnv();
  const subs: { [K in SpeechEventType]: Array<(v: SpeechEvents[K]) => void> } = {
    interim: [],
    final: [],
    error: [],
    end: [],
  };
  const emit = <K extends SpeechEventType>(type: K, value: SpeechEvents[K]) => {
    for (const h of [...subs[type]]) h(value);
  };
  let rec: RecognitionLike | null = null;
  let listening = false;

  const finish = () => {
    rec = null;
    listening = false;
    emit('end', undefined);
  };

  return {
    get supported() {
      return !!env.SpeechRecognition;
    },
    get listening() {
      return listening;
    },
    start() {
      if (listening) return true;
      if (!env.SpeechRecognition) return false;
      const current = new env.SpeechRecognition();
      current.lang = o.lang;
      current.continuous = o.continuous ?? false;
      current.interimResults = true;
      current.onresult = (e) => {
        let interim = '';
        for (let i = e.resultIndex ?? 0; i < e.results.length; i++) {
          const r = e.results[i];
          const text = r?.[0]?.transcript ?? '';
          if (r?.isFinal) emit('final', text);
          else interim += text;
        }
        emit('interim', interim);
      };
      current.onerror = (e) => emit('error', errorCode(e.error));
      current.onend = () => {
        if (rec === current) finish();
      };
      try {
        current.start();
      } catch {
        emit('error', 'unknown');
        return false;
      }
      rec = current;
      listening = true;
      return true;
    },
    stop() {
      if (!rec) return;
      try {
        rec.stop();
      } catch {
        // already stopped: the browser has ended it
      }
    },
    abort() {
      const r = rec;
      if (!r) return;
      r.onresult = null;
      r.onerror = null;
      r.onend = null;
      rec = null;
      try {
        r.abort();
      } catch {
        // already stopped
      }
      listening = false;
      emit('end', undefined);
    },
    on(type, handler) {
      const list = subs[type] as Array<(v: SpeechEvents[typeof type]) => void>;
      list.push(handler);
      return () => {
        const i = list.indexOf(handler);
        if (i >= 0) list.splice(i, 1);
      };
    },
  };
}
