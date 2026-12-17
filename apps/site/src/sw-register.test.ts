import { describe, expect, it, vi } from 'vitest';
import { watchRegistration } from './sw-register';

function fakeWorker(state: string) {
  return Object.assign(new EventTarget(), {
    state,
    postMessage: vi.fn(),
  }) as unknown as ServiceWorker & {
    postMessage: ReturnType<typeof vi.fn>;
  };
}

function fakeRegistration(waiting: ServiceWorker | null = null) {
  const target = new EventTarget();
  return Object.assign(target, {
    waiting,
    installing: null as ServiceWorker | null,
    dispatch: (type: string) => target.dispatchEvent(new Event(type)),
  }) as unknown as Pick<
    ServiceWorkerRegistration,
    'waiting' | 'installing' | 'addEventListener'
  > & {
    installing: ServiceWorker | null;
    waiting: ServiceWorker | null;
    dispatch: (t: string) => void;
  };
}

describe('watchRegistration', () => {
  it('reports a worker already waiting on a controlled page', () => {
    const onUpdate = vi.fn();
    const reg = fakeRegistration(fakeWorker('installed'));
    watchRegistration(reg, () => true, onUpdate);
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });

  it('does not report a waiting worker on a first visit (no controller yet)', () => {
    const onUpdate = vi.fn();
    watchRegistration(fakeRegistration(fakeWorker('installed')), () => false, onUpdate);
    expect(onUpdate).not.toHaveBeenCalled();
  });

  it('reports a new worker once it is installed on a controlled page', () => {
    const onUpdate = vi.fn();
    const reg = fakeRegistration();
    watchRegistration(reg, () => true, onUpdate);
    const next = fakeWorker('installing');
    reg.installing = next;
    reg.dispatch('updatefound');
    next.dispatchEvent(new Event('statechange'));
    expect(onUpdate).not.toHaveBeenCalled();
    (next as { state: string }).state = 'installed';
    next.dispatchEvent(new Event('statechange'));
    expect(onUpdate).toHaveBeenCalledTimes(1);
  });

  it('the apply callback posts SKIP_WAITING to the waiting worker', () => {
    const worker = fakeWorker('installed');
    const onUpdate = vi.fn();
    const originalNavigator = globalThis.navigator;
    Object.defineProperty(globalThis, 'navigator', {
      value: { serviceWorker: { controller: {}, addEventListener: vi.fn() } },
      configurable: true,
    });
    try {
      watchRegistration(fakeRegistration(worker), () => true, onUpdate);
      const apply = onUpdate.mock.calls[0]?.[0] as () => void;
      apply();
      expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
    } finally {
      Object.defineProperty(globalThis, 'navigator', {
        value: originalNavigator,
        configurable: true,
      });
    }
  });
});
