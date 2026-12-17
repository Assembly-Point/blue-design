import { describe, expect, it } from 'vitest';
import { speechLabels } from './SpeechButton';
import { createRecognizer, type RecognitionLike, type SpeechEvents, speechLocale } from './speech';

// A stand-in for the browser's SpeechRecognition: the test drives the events by hand.
class FakeRecognition implements RecognitionLike {
  static made: FakeRecognition[] = [];
  lang = '';
  continuous = false;
  interimResults = false;
  onresult: RecognitionLike['onresult'] = null;
  onerror: RecognitionLike['onerror'] = null;
  onend: RecognitionLike['onend'] = null;
  started = 0;
  stopped = 0;
  aborted = 0;
  constructor() {
    FakeRecognition.made.push(this);
  }
  start() {
    this.started++;
  }
  stop() {
    this.stopped++;
  }
  abort() {
    this.aborted++;
  }
  // Helpers that play the browser's part.
  heard(results: Array<[string, boolean]>, resultIndex = 0) {
    this.onresult?.({
      resultIndex,
      results: results.map(([transcript, isFinal]) => Object.assign([{ transcript }], { isFinal })),
    });
  }
  fail(error: string) {
    this.onerror?.({ error });
  }
  ended() {
    this.onend?.();
  }
}

const env = { SpeechRecognition: FakeRecognition };
const reset = () => {
  FakeRecognition.made = [];
};

function record<K extends keyof SpeechEvents>(
  r: ReturnType<typeof createRecognizer>,
  type: K,
): SpeechEvents[K][] {
  const seen: SpeechEvents[K][] = [];
  r.on(type, (v) => seen.push(v));
  return seen;
}

describe('createRecognizer', () => {
  it('reports unsupported and refuses to start without the API', () => {
    const r = createRecognizer({ lang: 'fr-CA', env: {} });
    expect(r.supported).toBe(false);
    expect(r.start()).toBe(false);
    expect(r.listening).toBe(false);
  });

  it('configures the browser with the language, one sentence, and interim results', () => {
    reset();
    const r = createRecognizer({ lang: 'en-CA', env });
    expect(r.start()).toBe(true);
    const [rec] = FakeRecognition.made;
    expect(rec?.lang).toBe('en-CA');
    expect(rec?.continuous).toBe(false);
    expect(rec?.interimResults).toBe(true);
  });

  it('turns interim words into final words, then ends', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    const interim = record(r, 'interim');
    const final = record(r, 'final');
    const ends = record(r, 'end');
    r.start();
    const rec = FakeRecognition.made[0] as FakeRecognition;
    rec.heard([['bonjour le', false]]);
    rec.heard([['bonjour le monde', true]]);
    rec.ended();
    expect(interim).toEqual(['bonjour le', '']);
    expect(final).toEqual(['bonjour le monde']);
    expect(ends).toHaveLength(1);
    expect(r.listening).toBe(false);
  });

  it('reads only the results from resultIndex on, so settled words are not repeated', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    const final = record(r, 'final');
    r.start();
    const rec = FakeRecognition.made[0] as FakeRecognition;
    rec.heard([
      ['premier', true],
      ['deuxième', true],
    ]);
    rec.heard(
      [
        ['premier', true],
        ['deuxième', true],
        ['troisième', true],
      ],
      2,
    );
    expect(final).toEqual(['premier', 'deuxième', 'troisième']);
  });

  it('maps service-not-allowed to not-allowed and keeps unknown codes apart', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    const errors = record(r, 'error');
    r.start();
    const rec = FakeRecognition.made[0] as FakeRecognition;
    rec.fail('service-not-allowed');
    rec.fail('something-new');
    expect(errors).toEqual(['not-allowed', 'unknown']);
  });

  it('stop() asks the browser to finish and the end event clears listening', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    r.start();
    expect(r.listening).toBe(true);
    r.stop();
    const rec = FakeRecognition.made[0] as FakeRecognition;
    expect(rec.stopped).toBe(1);
    expect(r.listening).toBe(true);
    rec.ended();
    expect(r.listening).toBe(false);
  });

  it('does not start a second session while one runs', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    expect(r.start()).toBe(true);
    expect(r.start()).toBe(true);
    expect(FakeRecognition.made).toHaveLength(1);
  });

  it('abort() drops the session, emits end and detaches the browser handlers', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    const ends = record(r, 'end');
    const final = record(r, 'final');
    r.start();
    const rec = FakeRecognition.made[0] as FakeRecognition;
    r.abort();
    expect(rec.aborted).toBe(1);
    expect(rec.onresult).toBeNull();
    expect(r.listening).toBe(false);
    expect(ends).toHaveLength(1);
    expect(final).toEqual([]);
  });

  it('reports a failed start as an error and not as listening', () => {
    class Broken extends FakeRecognition {
      override start() {
        throw new Error('InvalidStateError');
      }
    }
    const r = createRecognizer({ lang: 'fr-CA', env: { SpeechRecognition: Broken } });
    const errors = record(r, 'error');
    expect(r.start()).toBe(false);
    expect(errors).toEqual(['unknown']);
    expect(r.listening).toBe(false);
  });

  it('stops sending events to a removed handler', () => {
    reset();
    const r = createRecognizer({ lang: 'fr-CA', env });
    const seen: string[] = [];
    const off = r.on('final', (v) => seen.push(v));
    r.start();
    off();
    (FakeRecognition.made[0] as FakeRecognition).heard([['ignoré', true]]);
    expect(seen).toEqual([]);
  });
});

describe('language', () => {
  it('maps the app locale to Canadian dictation', () => {
    expect(speechLocale('fr')).toBe('fr-CA');
    expect(speechLocale('en')).toBe('en-CA');
  });

  it('has a non-empty French and English label for every visible string', () => {
    const fr = speechLabels('fr');
    const en = speechLabels('en');
    for (const key of Object.keys(fr) as Array<keyof typeof fr>) {
      expect(fr[key]).not.toBe('');
      expect(en[key]).not.toBe('');
      expect(fr[key]).not.toBe(en[key]);
    }
  });
});
