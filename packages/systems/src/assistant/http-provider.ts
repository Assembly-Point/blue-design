/**
 * http-provider.ts: the real assistant provider, which talks to the Worker route POST /ai/chat
 *
 * Context: the chat store only knows AssistantProvider (see types.ts). This provider sends the
 * conversation to the Worker, which forwards it to the Anthropic Messages API and streams the answer
 * back as Server-Sent Events. The API key never reaches the browser.
 * What it implements: createHttpProvider({ url }) returns a provider whose stream() posts the request
 * body and yields each text_delta of the SSE stream as a chunk. A 503 from the Worker means no key is
 * configured, and it is thrown as AssistantUnavailableError so the UI can show a disabled state.
 * Gotcha: the body is read incrementally with a TextDecoder, so a multi-byte character split across
 * two network chunks is never corrupted. Aborting the signal cancels the reader.
 */
import type { AssistantProvider, AssistantRequest } from './types';

export class AssistantUnavailableError extends Error {
  constructor() {
    super('The assistant is not configured on this server yet.');
    this.name = 'AssistantUnavailableError';
  }
}

interface HttpProviderOptions {
  url?: string;
  fetchImpl?: typeof fetch;
}

/** Yields the text of every content_block_delta event in an SSE body. */
export async function* readTextDeltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let idx = buf.indexOf('\n\n');
      while (idx !== -1) {
        const event = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        const text = textOf(event);
        if (text) yield text;
        idx = buf.indexOf('\n\n');
      }
    }
    buf += decoder.decode();
    const tail = textOf(buf);
    if (tail) yield tail;
  } finally {
    reader.releaseLock();
  }
}

function textOf(event: string): string {
  let data = '';
  for (const line of event.split('\n')) {
    if (line.startsWith('data:')) data += line.slice(5).trimStart();
  }
  if (!data) return '';
  const parsed = JSON.parse(data) as {
    type?: string;
    delta?: { type?: string; text?: string };
    error?: { message?: string };
  };
  if (parsed.type === 'error') throw new Error(parsed.error?.message ?? 'Assistant error');
  return parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta'
    ? (parsed.delta.text ?? '')
    : '';
}

export function createHttpProvider(opts: HttpProviderOptions = {}): AssistantProvider {
  const url = opts.url ?? '/design/api/ai/chat';
  const doFetch = opts.fetchImpl ?? fetch;
  return {
    id: 'http',
    name: 'Assistant',
    async *stream(req: AssistantRequest, signal: AbortSignal) {
      const res = await doFetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
        body: JSON.stringify(req),
        signal,
      });
      if (res.status === 503) throw new AssistantUnavailableError();
      if (!res.ok || !res.body) throw new Error(`Assistant request failed (${res.status})`);
      yield* readTextDeltas(res.body);
    },
  };
}
