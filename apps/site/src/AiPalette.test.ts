import type { PaletteItem } from '@blue-design/commands';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { type AiPreview, makeAiAsk } from './AiPalette';

const strings = { disabled: 'Off', disabledHint: 'Later', error: 'Failed' };
const commands: PaletteItem[] = [
  { id: '/settings/language', label: 'Change language', run: () => {} },
  { id: '/settings/audio', label: 'Audio settings', run: () => {} },
];
const signal = new AbortController().signal;

function fakeFetch(status: number, body: unknown) {
  const fn = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('makeAiAsk', () => {
  it('shows a disabled row when the Worker answers 503', async () => {
    fakeFetch(503, { error: 'AI is not configured' });
    const ask = makeAiAsk(commands, () => {}, strings);
    const rows = await ask('hello', signal);
    expect(rows.map((r) => r.label)).toEqual(['Off']);
  });

  it('posts the palette list and returns the suggested command with its explanation', async () => {
    const fetchFn = fakeFetch(200, { id: '/settings/audio', explanation: 'Open audio.' });
    const ask = makeAiAsk(commands, () => {}, strings);
    const rows = await ask('sound', signal);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/design/api/ai/ask');
    expect(JSON.parse(init.body as string)).toEqual({
      query: 'sound',
      commands: [
        { id: '/settings/language', label: 'Change language' },
        { id: '/settings/audio', label: 'Audio settings' },
      ],
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]?.label).toBe('Audio settings');
    expect(rows[0]?.hint).toBe('Open audio.');
  });

  it('runs nothing until the row is chosen, then hands the command to the preview', async () => {
    fakeFetch(200, { id: '/settings/audio', explanation: 'Open audio.' });
    const run = vi.fn();
    const list = [{ id: '/settings/audio', label: 'Audio settings', run }];
    const previews: AiPreview[] = [];
    const rows = await makeAiAsk(list, (p) => previews.push(p), strings)('sound', signal);
    expect(run).not.toHaveBeenCalled();
    rows[0]?.run();
    expect(run).not.toHaveBeenCalled();
    expect(previews).toHaveLength(1);
    previews[0]?.run();
    expect(run).toHaveBeenCalledOnce();
  });

  it('drops an id the model invented and shows the error row', async () => {
    fakeFetch(200, { id: '/made/up', explanation: 'Try this.' });
    const rows = await makeAiAsk(commands, () => {}, strings)('x', signal);
    expect(rows.map((r) => r.label)).toEqual(['Failed']);
  });
});
