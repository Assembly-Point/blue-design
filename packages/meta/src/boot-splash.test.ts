// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { bootSplash, bootSplashHtml } from '../boot-splash.mjs';

const options = {
  name: 'Chess "XP" <beta>',
  icon: '/chess/apple-touch-icon.png',
  background: { dark: '#02060d', light: '#eef3f9' },
  text: { dark: '#d7e6f8', light: '#1b2a3d' },
  accent: '#4ea3ff',
};

/** Runs the inline script the way a browser would while parsing the page. */
function mount(html: string) {
  document.body.innerHTML = `<div id="root">${html}</div>`;
  const script = document.querySelector('#root script');
  // biome-ignore lint/security/noGlobalEval: executing the generated inline script is the test
  const runInline = globalThis.eval;
  if (script) runInline(script.textContent ?? '');
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('boot splash', () => {
  it('escapes the name and paints both colour modes', () => {
    const html = bootSplashHtml(options);
    expect(html).toContain('aria-label="Chess &quot;XP&quot; &lt;beta&gt;"');
    expect(html).toContain('background:#02060d');
    expect(html).toContain('@media (prefers-color-scheme:light){#apds-boot{background:#eef3f9');
    expect(html).toContain('prefers-reduced-motion:reduce');
  });

  it('offers a reload after the slow delay, only while the splash is still there', () => {
    vi.useFakeTimers();
    mount(bootSplashHtml({ ...options, slowAfterMs: 1000 }));
    vi.advanceTimersByTime(999);
    expect(document.querySelector('#apds-boot p')).toBeNull();
    vi.advanceTimersByTime(1);
    expect(document.querySelector('#apds-boot p a')).not.toBeNull();

    mount(bootSplashHtml({ ...options, slowAfterMs: 1000 }));
    // The app rendered: the root's content was replaced.
    (document.getElementById('root') as HTMLElement).textContent = 'app';
    expect(() => vi.advanceTimersByTime(1000)).not.toThrow();
    expect(document.querySelector('#apds-boot')).toBeNull();
  });

  it('fills the marker in index.html through the Vite plugin', () => {
    const plugin = bootSplash(options);
    const page = plugin.transformIndexHtml.handler('<div id="root"><!--boot-splash--></div>');
    expect(page).toContain('<div id="root"><style>');
    expect(page).not.toContain('<!--boot-splash-->');
  });
});
