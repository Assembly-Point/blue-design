/**
 * fake.ts: an offline stand-in for the real AI service, used for demos, tests and previews
 *
 * Context: the assistant must be demonstrable without an API key, without a network, and without
 * spending money. This provider implements the same contract as a real one (see types.ts), but
 * answers with a canned sentence that quotes the last message back to the person.
 * What it implements: createFakeProvider({ delayMs, fail }) returns a provider whose stream yields the
 * reply one word at a time, with a short pause between words (15 ms by default) so streaming looks real.
 * fail: true makes it throw, which lets a test check the error state of the chat. It stops early when
 * the request is aborted.
 * Gotcha: this is for demos and tests only, never a production answer.
 */
import type { AssistantProvider } from './types';

/** Offline provider: echoes a canned reply word by word. */
export function createFakeProvider(
  opts: { delayMs?: number; fail?: boolean } = {},
): AssistantProvider {
  const delay = opts.delayMs ?? 15;
  return {
    id: 'fake',
    name: 'Demo',
    async *stream(req, signal) {
      if (opts.fail) throw new Error('Provider unavailable');
      const last = req.messages[req.messages.length - 1]?.text ?? '';
      const words =
        `You asked: ${last}. This is an offline demo reply with ${req.system.length} characters of persona.`.split(
          ' ',
        );
      for (const w of words) {
        if (signal.aborted) return;
        if (delay) await new Promise((r) => setTimeout(r, delay));
        yield `${w} `;
      }
    },
  };
}
