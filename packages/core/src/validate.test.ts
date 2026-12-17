import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ApiError } from './api';
import { validate } from './validate';

const Item = z.object({ title: z.string().min(1), done: z.boolean() });

describe('validate', () => {
  it('returns the parsed value when the data matches', () => {
    expect(validate(Item, { title: 'Milk', done: false })).toEqual({ title: 'Milk', done: false });
  });

  it('throws a 422 ApiError naming the failing field', () => {
    try {
      validate(Item, { title: '', done: false });
      expect.fail('should have thrown');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(422);
      expect((err as ApiError).message.startsWith('title:')).toBe(true);
    }
  });
});
