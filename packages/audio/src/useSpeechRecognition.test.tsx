import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { RecognitionLike } from './speech';
import { useSpeechRecognition } from './useSpeechRecognition';

// Keeps the last fake recognizer so the test can play the browser's events.
const made: FakeRecognition[] = [];
class FakeRecognition implements RecognitionLike {
  lang = '';
  continuous = false;
  interimResults = false;
  onresult: RecognitionLike['onresult'] = null;
  onerror: RecognitionLike['onerror'] = null;
  onend: RecognitionLike['onend'] = null;
  aborted = false;
  constructor() {
    made.push(this);
  }
  start() {}
  stop() {
    this.onend?.();
  }
  abort() {
    this.aborted = true;
  }
}
const env = { SpeechRecognition: FakeRecognition };
const last = () => made[made.length - 1] as FakeRecognition;
const result = (transcript: string, isFinal: boolean) =>
  Object.assign([{ transcript }], { isFinal });

describe('useSpeechRecognition', () => {
  it('shows interim words, then keeps the final words when the browser settles', () => {
    const { result: hook } = renderHook(() => useSpeechRecognition({ lang: 'fr-CA', env }));
    act(() => hook.current.start());
    expect(hook.current.listening).toBe(true);

    act(() => last().onresult?.({ results: [result('bonjour', false)] }));
    expect(hook.current.transcript).toBe('bonjour');

    act(() => last().onresult?.({ results: [result('bonjour à tous', true)] }));
    expect(hook.current.final).toBe('bonjour à tous');
    expect(hook.current.interim).toBe('');

    act(() => last().onend?.());
    expect(hook.current.listening).toBe(false);
    expect(hook.current.transcript).toBe('bonjour à tous');
  });

  it('starts a fresh session each time', () => {
    const { result: hook } = renderHook(() => useSpeechRecognition({ lang: 'fr-CA', env }));
    act(() => hook.current.start());
    act(() => last().onresult?.({ results: [result('premier', true)] }));
    act(() => last().onend?.());
    act(() => hook.current.start());
    expect(hook.current.transcript).toBe('');
  });

  it('reports a blocked microphone as the error, and stops listening', () => {
    const { result: hook } = renderHook(() => useSpeechRecognition({ lang: 'fr-CA', env }));
    act(() => hook.current.start());
    act(() => last().onerror?.({ error: 'not-allowed' }));
    act(() => last().onend?.());
    expect(hook.current.error).toBe('not-allowed');
    expect(hook.current.listening).toBe(false);
  });

  it('ignores a silent session rather than reporting it as an error', () => {
    const { result: hook } = renderHook(() => useSpeechRecognition({ lang: 'fr-CA', env }));
    act(() => hook.current.start());
    act(() => last().onerror?.({ error: 'no-speech' }));
    expect(hook.current.error).toBeNull();
  });

  it('aborts the open session on unmount', () => {
    const { result: hook, unmount } = renderHook(() =>
      useSpeechRecognition({ lang: 'fr-CA', env }),
    );
    act(() => hook.current.start());
    const rec = last();
    unmount();
    expect(rec.aborted).toBe(true);
  });

  it('is not supported without the API', () => {
    const { result: hook } = renderHook(() => useSpeechRecognition({ lang: 'fr-CA', env: {} }));
    expect(hook.current.supported).toBe(false);
    act(() => hook.current.start());
    expect(hook.current.listening).toBe(false);
  });
});
