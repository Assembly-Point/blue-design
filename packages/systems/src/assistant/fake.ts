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
