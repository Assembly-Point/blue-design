import { describe, expect, it } from 'vitest';
import { CreateItemSchema, UpdateItemSchema } from './schemas';

describe('UpdateItemSchema', () => {
  it('rejects an update that changes nothing', () => {
    expect(UpdateItemSchema.safeParse({}).success).toBe(false);
  });

  it('accepts an update that changes one field', () => {
    expect(UpdateItemSchema.safeParse({ done: true }).success).toBe(true);
  });
});

describe('CreateItemSchema', () => {
  it('defaults a new item to not done', () => {
    expect(CreateItemSchema.parse({ title: 'Lait' })).toEqual({ title: 'Lait', done: false });
  });
});
