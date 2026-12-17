import { describe, expect, it } from 'vitest';
import { listenOnce, type SpeechRecognitionCtor, type SpeechRecognitionLike } from './voice';

/** Fake recognizer: records the config and lets the test fire a result. */
function fakeCtor() {
  const made: FakeRec[] = [];
  class FakeRec implements SpeechRecognitionLike {
    lang = '';
    interimResults = true;
    continuous = true;
    onresult: SpeechRecognitionLike['onresult'] = null;
    onend: SpeechRecognitionLike['onend'] = null;
    onerror: SpeechRecognitionLike['onerror'] = null;
    started = false;
    stopped = false;
    constructor() {
      made.push(this);
    }
    start() {
      this.started = true;
    }
    stop() {
      this.stopped = true;
    }
  }
  const first = (): FakeRec => {
    const rec = made[0];
    if (!rec) throw new Error('no recognizer was created');
    return rec;
  };
  return { Ctor: FakeRec as unknown as SpeechRecognitionCtor, made, first };
}

describe('listenOnce', () => {
  it('returns null when the browser has no speech recognition', () => {
    expect(
      listenOnce(
        'fr-CA',
        () => {},
        () => {},
        null,
      ),
    ).toBeNull();
  });

  it('records one final phrase in the given language and passes the transcript on', () => {
    const { Ctor, first } = fakeCtor();
    const texts: string[] = [];
    let done = 0;
    const stop = listenOnce(
      'fr-CA',
      (t) => texts.push(t),
      () => done++,
      Ctor,
    );
    expect(stop).not.toBeNull();
    const rec = first();
    expect(rec.lang).toBe('fr-CA');
    expect(rec.interimResults).toBe(false);
    expect(rec.continuous).toBe(false);
    expect(rec.started).toBe(true);
    first().onresult?.({ results: [[{ transcript: ' changer ' }], [{ transcript: 'la langue' }]] });
    expect(texts).toEqual(['changer la langue']);
    first().onend?.();
    expect(done).toBe(1);
  });

  it('ignores an empty result and ends on error', () => {
    const { Ctor, first } = fakeCtor();
    const texts: string[] = [];
    let done = 0;
    listenOnce(
      'en-CA',
      (t) => texts.push(t),
      () => done++,
      Ctor,
    );
    first().onresult?.({ results: [[{ transcript: '   ' }]] });
    expect(texts).toEqual([]);
    first().onerror?.();
    expect(done).toBe(1);
  });
});
