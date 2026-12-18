import vm from 'node:vm';
import { describe, expect, it, vi } from 'vitest';
import { buildServiceWorker, cacheNameFor, listPrecacheAssets } from './sw-generator.mjs';

describe('listPrecacheAssets', () => {
  it('precaches the shell page and the built assets only', () => {
    const files = [
      'index.html',
      'assets/index-abc.js',
      'assets/index-abc.css',
      'assets/font-1.woff2',
      'assets/logo.png',
      'builder/index.html',
      'roadmap.json',
      'sw.js',
    ];
    expect(listPrecacheAssets(files)).toEqual([
      '/design/',
      '/design/assets/font-1.woff2',
      '/design/assets/index-abc.css',
      '/design/assets/index-abc.js',
      '/design/index.html',
    ]);
  });
});

describe('cacheNameFor', () => {
  it('names the cache after the build sha and strips unsafe characters', () => {
    expect(cacheNameFor('a1b2c3d')).toBe('apds-shell-a1b2c3d');
    expect(cacheNameFor('a/b c')).toBe('apds-shell-abc');
    expect(cacheNameFor('')).toBe('apds-shell-dev');
  });
});

describe('buildServiceWorker', () => {
  const src = buildServiceWorker({
    assets: ['/design/', '/design/index.html'],
    cacheName: 'apds-shell-x',
  });

  it('embeds the cache name and precache list', () => {
    expect(src).toContain('const CACHE = "apds-shell-x";');
    expect(src).toContain('const SHELL = ["/design/","/design/index.html"];');
  });

  it('waits for SKIP_WAITING instead of activating on its own', () => {
    expect(src).toContain("event.data.type === 'SKIP_WAITING'");
    const installBlock = src.split("addEventListener('activate'")[0];
    expect(installBlock).not.toContain('skipWaiting');
  });
});

/** Runs the generated worker in a sandbox and returns its registered event handlers. */
function loadWorker() {
  const handlers = {};
  const sandbox = {
    self: {
      location: { origin: 'https://alderoberge.com' },
      addEventListener: (type, fn) => {
        handlers[type] = fn;
      },
      registration: { showNotification: vi.fn(async () => undefined) },
      clients: {
        matchAll: vi.fn(async () => []),
        openWindow: vi.fn(async () => null),
        claim: async () => undefined,
      },
      skipWaiting: () => undefined,
    },
    caches: {
      open: async () => ({}),
      keys: async () => [],
      delete: async () => true,
      match: async () => undefined,
    },
    URL,
    Promise,
  };
  vm.runInNewContext(
    buildServiceWorker({ assets: ['/design/'], cacheName: 'apds-shell-t' }),
    sandbox,
  );
  return { handlers, self: sandbox.self };
}

/** Runs a worker event handler and resolves when the work it queued (waitUntil) has finished. */
async function fire(handler, event) {
  const pending = [];
  handler({ ...event, waitUntil: (p) => pending.push(p) });
  await Promise.all(pending);
}

describe('push handler', () => {
  it('shows a notification from the JSON payload', async () => {
    const { handlers, self } = loadWorker();
    const payload = { title: 'Nouveau', body: 'Corps', url: '/design/roadmap' };
    await fire(handlers.push, { data: { json: () => payload } });
    expect(self.registration.showNotification).toHaveBeenCalledWith('Nouveau', {
      body: 'Corps',
      data: { url: '/design/roadmap' },
    });
  });

  it('falls back to a generic title when the payload is not JSON', async () => {
    const { handlers, self } = loadWorker();
    await fire(handlers.push, {
      data: {
        json: () => {
          throw new SyntaxError('not json');
        },
      },
    });
    expect(self.registration.showNotification).toHaveBeenCalledWith('APDS', {
      body: '',
      data: { url: '/design/' },
    });
  });
});

describe('notificationclick handler', () => {
  const click = (url) => ({
    notification: { data: { url }, close: vi.fn() },
  });

  it('focuses an open window already on the target URL', async () => {
    const { handlers, self } = loadWorker();
    const focus = vi.fn(async () => undefined);
    self.clients.matchAll = vi.fn(async () => [{ url: 'https://alderoberge.com/design/x', focus }]);
    const event = click('/design/x');
    await fire(handlers.notificationclick, event);
    expect(event.notification.close).toHaveBeenCalled();
    expect(focus).toHaveBeenCalled();
    expect(self.clients.openWindow).not.toHaveBeenCalled();
  });

  it('opens the target URL when no window is on it', async () => {
    const { handlers, self } = loadWorker();
    await fire(handlers.notificationclick, click('/design/x'));
    expect(self.clients.openWindow).toHaveBeenCalledWith('https://alderoberge.com/design/x');
  });

  it('never opens another origin', async () => {
    const { handlers, self } = loadWorker();
    await fire(handlers.notificationclick, click('https://evil.example.test/steal'));
    expect(self.clients.openWindow).toHaveBeenCalledWith('https://alderoberge.com/design/');
  });
});
