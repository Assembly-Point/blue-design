import { describe, expect, it, vi } from 'vitest';
import { AI_MODE_ID, aiMode, aiSource } from './aiMode';

describe('aiSource', () => {
  it('belongs to the AI mode only', () => {
    const src = aiSource(async () => [], 'AI');
    expect(src.mode).toBe(AI_MODE_ID);
    expect(aiMode('AI').prefix).toBe('?');
  });

  it('does not call the model for an empty question', async () => {
    const ask = vi.fn(async () => []);
    const src = aiSource(ask, 'AI');
    const out = await src.search('   ', new AbortController().signal);
    expect(out).toEqual([]);
    expect(ask).not.toHaveBeenCalled();
  });

  it('sends the trimmed question and returns the answers', async () => {
    const answer = { id: 'a1', label: 'Answer', run: () => {} };
    const ask = vi.fn(async () => [answer]);
    const src = aiSource(ask, 'AI');
    const out = await src.search('  change language ', new AbortController().signal);
    expect(ask).toHaveBeenCalledWith('change language', expect.any(AbortSignal));
    expect(out).toEqual([answer]);
  });
});
