/**
 * useSpeechRecognition.ts: React hook over createRecognizer, for a dictation control in any component
 * The hook keeps the words of the current session (final and interim), the listening state and the last error.
 * Each start() begins a fresh session; the text is what the person said since then, so the caller decides where it goes.
 * It rebuilds the recognizer when the language changes and aborts it on unmount, so no microphone stays open.
 * "no-speech" and "aborted" are not errors to show: the person simply said nothing, or stopped.
 */

import { useEffect, useMemo, useState } from 'react';
import { createRecognizer, type SpeechEnv, type SpeechErrorCode } from './speech';

export interface UseSpeechOptions {
  lang: string;
  continuous?: boolean;
  /** Pass a stable object (module level or memoised); tests inject a fake here. */
  env?: SpeechEnv;
}

export interface SpeechState {
  supported: boolean;
  listening: boolean;
  /** Settled words of this session. */
  final: string;
  /** Words still being heard. */
  interim: string;
  /** final and interim joined: what to show in the text box. */
  transcript: string;
  error: SpeechErrorCode | null;
  start(): void;
  stop(): void;
  toggle(): void;
}

function join(a: string, b: string): string {
  return [a.trim(), b.trim()].filter(Boolean).join(' ');
}

export function useSpeechRecognition(o: UseSpeechOptions): SpeechState {
  const { lang, continuous = false, env } = o;
  const [final, setFinal] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<SpeechErrorCode | null>(null);
  const rec = useMemo(() => createRecognizer({ lang, continuous, env }), [lang, continuous, env]);

  useEffect(() => {
    const offs = [
      rec.on('interim', setInterim),
      rec.on('final', (text) => setFinal((f) => join(f, text))),
      rec.on('error', (code) => {
        if (code !== 'no-speech' && code !== 'aborted') setError(code);
      }),
      rec.on('end', () => {
        setListening(false);
        setInterim('');
      }),
    ];
    return () => {
      for (const off of offs) off();
      rec.abort();
    };
  }, [rec]);

  const start = () => {
    setFinal('');
    setInterim('');
    setError(null);
    if (rec.start()) setListening(true);
  };
  const stop = () => rec.stop();

  return {
    supported: rec.supported,
    listening,
    final,
    interim,
    transcript: join(final, interim),
    error,
    start,
    stop,
    toggle: () => (listening ? stop() : start()),
  };
}
