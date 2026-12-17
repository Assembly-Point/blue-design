import { describe, expect, it } from 'vitest';
import { AssistantUnavailableError, createHttpProvider } from './http-provider';

const enc = new TextEncoder();

/** Builds a body that delivers the given pieces one by one, so events can be split across chunks. */
function streamOf(pieces: string[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(ctrl) {
      for (const p of pieces) ctrl.enqueue(enc.encode(p));
      ctrl.close();
    },
  });
}

const delta = (text: string) =>
  `event: content_block_delta\ndata: ${JSON.stringify({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } })}\n\n`;

const req = { messages: [{ role: 'user' as const, text: 'hi' }], system: 'sys' };

describe('createHttpProvider', () => {
  it('yields each text delta, even when events are split across chunks', async () => {
    const full = `event: message_start\ndata: {"type":"message_start"}\n\n${delta('Bon')}${delta('jour')}event: message_stop\ndata: {"type":"message_stop"}\n\n`;
    const pieces = full.match(/[\s\S]{1,17}/g) ?? [];
    const fetchImpl = (async () =>
      new Response(streamOf(pieces), {
        status: 200,
        headers: { 'content-type': 'text/event-stream' },
      })) as unknown as typeof fetch;
    const p = createHttpProvider({ url: '/x', fetchImpl });
    const out: string[] = [];
    for await (const c of p.stream(req, new AbortController().signal)) out.push(c);
    expect(out.join('')).toBe('Bonjour');
  });

  it('posts the request as JSON to the configured url', async () => {
    let seen: { url: string; body: string } | undefined;
    const fetchImpl = (async (url: string, init: RequestInit) => {
      seen = { url, body: String(init.body) };
      return new Response(streamOf([delta('ok')]), { status: 200 });
    }) as unknown as typeof fetch;
    const p = createHttpProvider({ url: '/ai/chat', fetchImpl });
    for await (const _ of p.stream(req, new AbortController().signal)) void _;
    expect(seen?.url).toBe('/ai/chat');
    expect(JSON.parse(seen?.body ?? '{}')).toEqual(req);
  });

  it('throws AssistantUnavailableError on 503 (no key configured)', async () => {
    const fetchImpl = (async () => new Response('{}', { status: 503 })) as unknown as typeof fetch;
    const p = createHttpProvider({ url: '/x', fetchImpl });
    const run = async () => {
      for await (const _ of p.stream(req, new AbortController().signal)) void _;
    };
    await expect(run()).rejects.toBeInstanceOf(AssistantUnavailableError);
  });

  it('surfaces an error event from the stream', async () => {
    const err = 'event: error\ndata: {"type":"error","error":{"message":"Overloaded"}}\n\n';
    const fetchImpl = (async () =>
      new Response(streamOf([err]), { status: 200 })) as unknown as typeof fetch;
    const p = createHttpProvider({ url: '/x', fetchImpl });
    const run = async () => {
      for await (const _ of p.stream(req, new AbortController().signal)) void _;
    };
    await expect(run()).rejects.toThrow('Overloaded');
  });
});
