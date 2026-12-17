import { describe, expect, it } from 'vitest';
import { createFakeProvider } from './fake';
import { buildSystemPrompt } from './persona';
import { askAiCommand, createAssistant } from './store';
import { defaultPersona } from './types';
import { ConsentError, createVoice, type VoiceEnv } from './voice';

describe('assistant', () => {
  it('streams a reply into the last message', async () => {
    const a = createAssistant(createFakeProvider({ delayMs: 0 }));
    await a.send('hello');
    const m = a.store.getState().messages;
    expect(m).toHaveLength(2);
    expect(m[1]?.text).toContain('You asked: hello');
    expect(m[1]?.streaming).toBe(false);
  });
  it('records a provider error on the message and frees the dock', async () => {
    const a = createAssistant(createFakeProvider({ fail: true }));
    await a.send('x');
    expect(a.store.getState().messages[1]?.error).toBe('Provider unavailable');
    expect(a.store.getState().busy).toBe(false);
  });
  it('stop aborts mid-stream', async () => {
    const a = createAssistant(createFakeProvider({ delayMs: 5 }));
    const p = a.send('abort me');
    setTimeout(() => a.stop(), 12);
    await p;
    expect(a.store.getState().messages[1]?.text.split(' ').length).toBeLessThan(14);
  });
  it('persona chips change the system prompt', () => {
    expect(
      buildSystemPrompt({
        ...defaultPersona,
        tone: 'formal',
        length: 'short',
        language: 'fr',
        name: 'Lia',
      }),
    ).toMatch(/Lia.*formal.*one or two.*Québec French/);
  });
  it('ask AI fallback opens the dock and sends', async () => {
    const a = createAssistant(createFakeProvider({ delayMs: 0 }));
    expect(askAiCommand(a, '  ')).toBeNull();
    askAiCommand(a, 'what is a node?')?.run();
    expect(a.store.getState().open).toBe(true);
    await new Promise((r) => setTimeout(r, 20));
    expect(a.store.getState().messages[0]?.text).toBe('what is a node?');
  });
});

describe('voice', () => {
  const env: VoiceEnv = {
    speechSynthesis: { speak() {}, cancel() {} },
    Utterance: class {
      lang = '';
      constructor(public t: string) {}
    } as never,
  };
  it('refuses to listen or speak before consent', () => {
    const v = createVoice(env);
    expect(() => v.speak('hi', 'fr-CA')).toThrow(ConsentError);
  });
  it('reports load progress on consent', async () => {
    const v = createVoice(env, async (p) => {
      p(40);
      p(140);
    });
    const seen: number[] = [];
    await v.consent((p) => seen.push(p));
    expect(seen).toEqual([0, 40, 100, 100]);
    expect(v.load).toBe('ready');
  });
  it('is unsupported without any speech API', async () => {
    const v = createVoice({});
    await v.consent();
    expect(v.load).toBe('unsupported');
    expect(v.consented).toBe(false);
  });
});
