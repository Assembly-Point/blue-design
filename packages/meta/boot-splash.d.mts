// Types for boot-splash.mjs (plain JavaScript so vite.config.ts can load it in Node).
import type { Plugin } from 'vite';

export interface BootSplashOptions {
  /** App name under the icon. */
  name: string;
  /** URL of the icon (the 180 px apple-touch-icon is a good pick: opaque and already cached). */
  icon: string;
  /** Page colour in each mode, the same as the app's background. */
  background: { dark: string; light: string };
  /** Name colour in each mode. */
  text: { dark: string; light: string };
  /** Colour of the step icons and the Reload button; one colour, or one per mode. */
  accent: string | { dark: string; light: string };
  /** Line shown after slowAfterMs. */
  stillLoading?: { fr: string; en: string };
  /** Text of the reload link. */
  reload?: { fr: string; en: string };
  /** When the line appears; 15 000 ms by default. */
  slowAfterMs?: number;
}

export function bootSplashHtml(options: BootSplashOptions): string;

export function bootSplash(options: BootSplashOptions): Plugin & {
  transformIndexHtml: { order: 'post'; handler: (source: string) => string };
};
