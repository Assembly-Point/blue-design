import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { coerceField, fieldsFromSchema } from './fields';

describe('field inference', () => {
  it('maps zod types to field types', () => {
    const f = fieldsFromSchema(
      z.object({
        title: z.string(),
        notes: z.string().optional(),
        count: z.number(),
        opacity: z.number().gt(0).lt(1),
        done: z.boolean().default(false),
        status: z.enum(['todo', 'done']),
        accentColor: z.string(),
        due: z.date(),
      }),
    );
    expect(f.map((x) => x.type)).toEqual([
      'text',
      'textarea',
      'number',
      'range',
      'boolean',
      'select',
      'color',
      'date',
    ]);
    expect(f.find((x) => x.key === 'status')?.options).toEqual(['todo', 'done']);
    expect(f.find((x) => x.key === 'accentColor')?.label).toBe('Accent Color');
  });
  it('coerces control values', () => {
    const num = { key: 'n', label: 'N', type: 'number' as const };
    expect(coerceField(num, '4.5')).toBe(4.5);
    expect(coerceField(num, '')).toBeUndefined();
    expect(coerceField({ ...num, type: 'boolean' }, true)).toBe(true);
  });
});
