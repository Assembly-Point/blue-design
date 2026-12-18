import { memoryAdapter } from '@blue-design/core/storage';
import { describe, expect, it } from 'vitest';
import {
  clearHistory,
  loadHistory,
  loadPersona,
  MAX_HISTORY,
  saveHistory,
  savePersona,
} from './persist';
import { defaultPersona } from './types';

describe('assistant persistence', () => {
  it('keeps the persona per app id', () => {
    const adapter = memoryAdapter();
    savePersona('folding', { ...defaultPersona, tone: 'formal' }, adapter);
    expect(loadPersona('folding', adapter).tone).toBe('formal');
    expect(loadPersona('hexalt', adapter).tone).toBe(defaultPersona.tone);
  });

  it('bounds the saved history and drops streaming flags', () => {
    const adapter = memoryAdapter();
    const many = Array.from({ length: MAX_HISTORY + 5 }, (_, i) => ({
      id: `m${i}`,
      role: 'user' as const,
      text: `t${i}`,
      streaming: i === MAX_HISTORY + 4,
    }));
    saveHistory('app', many, adapter);
    const back = loadHistory('app', adapter);
    expect(back).toHaveLength(MAX_HISTORY);
    expect(back[0]?.text).toBe('t4');
    expect(back.every((m) => m.streaming === undefined)).toBe(true);
  });

  it('clear removes only that app history', () => {
    const adapter = memoryAdapter();
    saveHistory('a', [{ id: '1', role: 'user', text: 'x' }], adapter);
    saveHistory('b', [{ id: '2', role: 'user', text: 'y' }], adapter);
    clearHistory('a', adapter);
    expect(loadHistory('a', adapter)).toEqual([]);
    expect(loadHistory('b', adapter)).toHaveLength(1);
  });

  it('reads a corrupt value as empty', () => {
    const adapter = memoryAdapter({ 'assistant.history.a': '{not json' });
    expect(loadHistory('a', adapter)).toEqual([]);
  });
});
