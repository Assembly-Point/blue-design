import { describe, expect, it, vi } from 'vitest';
import { app, BASE } from '../app';
import { fakeEnv } from '../lib/system/testing';
import { askCommand } from './ai';

const commands = [
  { id: '/settings/language', label: 'Change language' },
  { id: '/settings/audio', label: 'Audio settings' },
];
const input = { query: 'how do I switch to French', commands };

const modelReply = (text: string) =>
  vi.fn(
    async () =>
      new Response(JSON.stringify({ content: [{ type: 'text', text }] }), { status: 200 }),
  ) as unknown as typeof fetch;

describe('askCommand', () => {
  it('answers 503 without calling the model when no key is set', async () => {
    const fetchImpl = vi.fn() as unknown as typeof fetch;
    const res = await askCommand({}, input, fetchImpl);
    expect(res).toEqual({ ok: false, status: 503, error: 'AI is not configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('returns the id the model picked from the list', async () => {
    const fetchImpl = modelReply(
      '{"id": "/settings/language", "explanation": "Open language settings."}',
    );
    const res = await askCommand({ ANTHROPIC_API_KEY: 'k' }, input, fetchImpl);
    expect(res).toEqual({
      ok: true,
      answer: { id: '/settings/language', explanation: 'Open language settings.' },
    });
    const [url, init] = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(JSON.parse(init.body as string).model).toBe('claude-haiku-5-5');
  });

  it('drops an id that is not in the command list', async () => {
    const fetchImpl = modelReply('{"id": "/made/up", "explanation": "Try this."}');
    const res = await askCommand({ ANTHROPIC_API_KEY: 'k' }, input, fetchImpl);
    expect(res).toEqual({ ok: true, answer: { id: null, explanation: 'Try this.' } });
  });

  it('answers 502 when the model reply is not JSON', async () => {
    const fetchImpl = modelReply('sorry, no idea');
    const res = await askCommand({ ANTHROPIC_API_KEY: 'k' }, input, fetchImpl);
    expect(res).toEqual({ ok: false, status: 502, error: 'The AI answer was not usable' });
  });

  it('answers 502 when the model service fails', async () => {
    const fetchImpl = vi.fn(
      async () => new Response('boom', { status: 500 }),
    ) as unknown as typeof fetch;
    const res = await askCommand({ ANTHROPIC_API_KEY: 'k' }, input, fetchImpl);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(502);
  });
});

describe('POST /ai/ask', () => {
  it('answers 503 when the key is not configured', async () => {
    const env = await fakeEnv({ ANTHROPIC_API_KEY: undefined });
    const res = await app.request(
      `https://alderoberge.com${BASE}/ai/ask`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(input),
      },
      env,
    );
    expect(res.status).toBe(503);
  });
});
