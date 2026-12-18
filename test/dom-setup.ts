/**
 * dom-setup.ts: shared setup for the component tests that run in jsdom.
 * Testing Library only cleans up after each test by itself when Vitest globals are on, which this repo keeps off,
 * so the cleanup is registered here. jsdom also lacks the native dialog methods, so a small stand-in is added:
 * showModal and close flip the `open` attribute and fire the same close event a browser fires.
 */
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
proto.showModal = function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
proto.close = function close(this: HTMLDialogElement) {
  if (!this.hasAttribute('open')) return;
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};

if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      dispatchEvent: () => false,
      onchange: null,
    }) as MediaQueryList;
}
Element.prototype.scrollIntoView ??= () => {};
// jsdom has no Web Animations API; the timescale module in @blue-design/tokens walks document.getAnimations() on import.
(document as { getAnimations?: () => Animation[] }).getAnimations ??= () => [];
// Ripples and fades call Element.animate, which jsdom lacks: a finished-at-once stand-in is enough here.
(Element.prototype as { animate?: unknown }).animate ??= () => ({
  finished: Promise.resolve(),
  cancel() {},
  finish() {},
  addEventListener() {},
  onfinish: null,
});
