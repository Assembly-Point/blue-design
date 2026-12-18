import { describe, expect, it } from 'vitest';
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
    expect(cacheNameFor('a1b2c3d')).toBe('blue-design-shell-a1b2c3d');
    expect(cacheNameFor('a/b c')).toBe('blue-design-shell-abc');
    expect(cacheNameFor('')).toBe('blue-design-shell-dev');
  });
});

describe('buildServiceWorker', () => {
  const src = buildServiceWorker({
    assets: ['/design/', '/design/index.html'],
    cacheName: 'blue-design-shell-x',
  });

  it('embeds the cache name and precache list', () => {
    expect(src).toContain('const CACHE = "blue-design-shell-x";');
    expect(src).toContain('const SHELL = ["/design/","/design/index.html"];');
  });

  it('waits for SKIP_WAITING instead of activating on its own', () => {
    expect(src).toContain("event.data.type === 'SKIP_WAITING'");
    const installBlock = src.split("addEventListener('activate'")[0];
    expect(installBlock).not.toContain('skipWaiting');
  });
});
