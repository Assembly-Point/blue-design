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

const splash = () => document.getElementById('apds-boot');

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('boot splash markup', () => {
  it('escapes the name and paints both colour modes', () => {
    const html = bootSplashHtml(options);
    expect(html).toContain('aria-label="Chess &quot;XP&quot; &lt;beta&gt;"');
    expect(html).toContain('--b-bg:#02060d');
    expect(html).toContain('--b-bg:#eef3f9');
    // Saved app mode wins over the system setting.
    expect(html).toContain('html[data-mode=light] #apds-boot');
    expect(html).toContain('prefers-reduced-motion:reduce');
  });

  it('takes one accent for both modes or one per mode', () => {
    expect(bootSplashHtml(options)).toContain('--b-accent:#4ea3ff');
    const perMode = bootSplashHtml({ ...options, accent: { dark: '#7cf2c4', light: '#0b6b4c' } });
    expect(perMode).toContain('--b-accent:#7cf2c4');
    expect(perMode).toContain('--b-accent:#0b6b4c');
  });

  it('shows the app icon and name, with no artwork of another app', () => {
    mount(bootSplashHtml(options));
    expect(document.querySelector('#apds-boot img.apds-icon')?.getAttribute('src')).toBe(
      '/chess/apple-touch-icon.png',
    );
    expect(document.querySelector('#apds-boot .apds-name')?.textContent).toBe('Chess "XP" <beta>');
    expect(document.querySelector('#apds-boot .apds-card')).toBeNull();
  });

  it('fills the marker in index.html through the Vite plugin', () => {
    const plugin = bootSplash(options);
    const page = plugin.transformIndexHtml.handler('<div id="root"><!--boot-splash--></div>');
    expect(page).toContain('<div id="root"><style>');
    expect(page).not.toContain('<!--boot-splash-->');
  });
});

describe('boot splash progress', () => {
  it('lists the page as received and the download as running', () => {
    mount(bootSplashHtml(options));
    const rows = [...document.querySelectorAll('#apds-boot .apds-log li')];
    expect(rows).toHaveLength(2);
    expect(rows[0]?.className).toBe('done');
    expect(rows[1]?.className).toBe('');
    expect(document.querySelector('#apds-boot .apds-status')?.textContent).toMatch(/…$/);
  });

  it('moves on to starting the app when the page finishes loading', () => {
    mount(bootSplashHtml(options));
    document.dispatchEvent(new Event('DOMContentLoaded'));
    const rows = [...document.querySelectorAll('#apds-boot .apds-log li')];
    expect(rows).toHaveLength(3);
    expect(rows[1]?.className).toBe('done');
    expect(rows[2]?.className).toBe('');
  });
});

describe('boot splash slow start', () => {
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
    expect(splash()).toBeNull();
  });
});

describe('boot splash failure', () => {
  it('shows the error with Reload and Copy when the app throws before it mounts', () => {
    mount(bootSplashHtml(options));
    window.dispatchEvent(new ErrorEvent('error', { message: 'boom', error: new Error('boom') }));
    const root = splash();
    expect(root?.getAttribute('role')).toBe('alert');
    expect(root?.querySelector('.apds-details')?.textContent).toContain('boom');
    expect(root?.querySelectorAll('.apds-actions button')).toHaveLength(2);
    // The step that was running is marked failed.
    expect(root?.querySelector('.apds-log li.failed')).not.toBeNull();
  });

  it('keeps the first error and ignores failed images', () => {
    mount(bootSplashHtml(options));
    const image = document.createElement('img');
    document.body.appendChild(image);
    image.dispatchEvent(new Event('error'));
    expect(splash()?.getAttribute('role')).toBe('status');

    window.dispatchEvent(new ErrorEvent('error', { message: 'first' }));
    window.dispatchEvent(new ErrorEvent('error', { message: 'second' }));
    expect(splash()?.querySelector('.apds-details')?.textContent).toContain('first');
    expect(splash()?.querySelector('.apds-details')?.textContent).not.toContain('second');
  });

  it('does nothing once the app has mounted', () => {
    mount(bootSplashHtml(options));
    (document.getElementById('root') as HTMLElement).textContent = 'app';
    expect(() => window.dispatchEvent(new ErrorEvent('error', { message: 'late' }))).not.toThrow();
    expect(document.body.textContent).toBe('app');
  });
});
