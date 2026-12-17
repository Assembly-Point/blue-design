import { describe, expect, it } from 'vitest';
import { createPrediction } from './prediction';

type Op = { add: number };
const apply = (n: number, op: Op) => n + op.add;

function deferred() {
  let resolve!: () => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('createPrediction', () => {
  it('shows the predicted state at once and confirms it when the server accepts', async () => {
    const pending = deferred();
    const store = createPrediction<number, Op>({
      initial: 0,
      apply,
      send: () => pending.promise,
      rollbackMessage: () => 'refused',
    });
    store.submit({ add: 2 });
    expect(store.getState()).toBe(2);
    expect(store.getConfirmed()).toBe(0);
    pending.resolve();
    await new Promise((r) => setTimeout(r, 0));
    expect(store.getConfirmed()).toBe(2);
    expect(store.getPending()).toHaveLength(0);
  });

  it('rolls back a refused op and every later op, with the message', async () => {
    const store = createPrediction<number, Op>({
      initial: 10,
      apply,
      send: async (op) => {
        if (op.add === 5) throw new Error('nope');
      },
      rollbackMessage: (error) => `Refused: ${(error as Error).message}`,
    });
    store.submit({ add: 1 });
    store.submit({ add: 5 });
    store.submit({ add: 3 });
    expect(store.getState()).toBe(19);
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    expect(store.getConfirmed()).toBe(11);
    expect(store.getState()).toBe(11);
    expect(store.getRollback()).toBe('Refused: nope');
    store.dismissRollback();
    expect(store.getRollback()).toBeNull();
  });

  it('keeps ops made offline and replays them in order after reconnect', async () => {
    const sent: number[] = [];
    const store = createPrediction<number, Op>({
      initial: 0,
      apply,
      send: async (op) => {
        sent.push(op.add);
      },
      rollbackMessage: () => 'refused',
    });
    store.setOnline(false);
    store.submit({ add: 1 });
    store.submit({ add: 2 });
    expect(sent).toEqual([]);
    expect(store.getState()).toBe(3);
    store.setOnline(true);
    await new Promise((r) => setTimeout(r, 0));
    await new Promise((r) => setTimeout(r, 0));
    expect(sent).toEqual([1, 2]);
    expect(store.getConfirmed()).toBe(3);
    expect(store.getPending()).toHaveLength(0);
  });
});
