import { describe, expect, it } from 'vitest';
import { createItemSync } from './items';
import { memoryStorage } from './sync';

describe('createItemSync prediction', () => {
  it('shows a new item at once, before the server answers', () => {
    const store = createItemSync({
      name: 'items-predict-test-a',
      now: () => 7,
      newId: () => 'fixed',
      storage: memoryStorage(),
      transport: {
        list: () => new Promise(() => {}),
        create: () => new Promise(() => {}),
        update: () => new Promise(() => {}),
        remove: () => new Promise(() => {}),
      },
    });
    const id = store.getState().add({ title: 'Pain', done: false });
    expect(id).toBe('fixed');
    expect(store.getState().items[id]).toEqual({
      id: 'fixed',
      title: 'Pain',
      done: false,
      rev: 0,
      updatedAt: 7,
    });
  });
});
