import { describe, expect, it } from 'vitest';
import { parseSearchOperators, removeOperator } from './searchOperators';

const KEYS = ['year', 'type', 'author'];

describe('searchOperators', () => {
  it('splits free text from operators', () => {
    const r = parseSearchOperators('invoice year:2024 type:pdf', KEYS);
    expect(r.text).toBe('invoice');
    expect(r.operators.map((o) => [o.key, o.value])).toEqual([
      ['year', '2024'],
      ['type', 'pdf'],
    ]);
  });

  it('reads quoted values with spaces and ignores key case', () => {
    const r = parseSearchOperators('Author:"Jane Doe" report', KEYS);
    expect(r.operators[0]).toMatchObject({ key: 'author', value: 'Jane Doe' });
    expect(r.text).toBe('report');
  });

  it('keeps unknown keys, times and empty values as free text', () => {
    const r = parseSearchOperators('meet at 12:30 foo:bar year:', KEYS);
    expect(r.operators).toEqual([]);
    expect(r.text).toBe('meet at 12:30 foo:bar year:');
  });

  it('removes one operator and keeps the rest of the input', () => {
    const input = 'invoice year:2024 type:pdf';
    const [year] = parseSearchOperators(input, KEYS).operators;
    expect(removeOperator(input, year as never)).toBe('invoice type:pdf');
  });
});
