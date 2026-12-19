/**
 * searchTracking.ts: reports what people search for to the shared Google Analytics tag
 *
 * Context: every Assembly Point site loads one analytics script (https://assemblypoint.ca/js/analytics.js). It
 * puts a small object, apTrack, on the page. The dashboard on assemblypoint.ca ranks each app's most frequent
 * search terms from what this file sends. The script waits until typing stops, sends each term once, drops
 * anything that looks like an email address or a phone number, and does nothing when the tag is off (local
 * development, Do Not Track), so callers never check anything first.
 * What it implements: trackSearch(text), safe to call on every change of a search field. It also declares the
 * shape of window.apTrack so TypeScript accepts the call.
 * Gotcha: the object is missing until the script has loaded (or when it is blocked), so the call is optional.
 */

declare global {
  interface Window {
    /** Set by the shared analytics script (assemblypoint.ca/js/analytics.js); absent when it did not load. */
    apTrack?: { search: (text: string) => void };
  }
}

/** Tells analytics that the person is searching for `text`. Safe on the server and when the tag is blocked. */
export function trackSearch(text: string): void {
  if (typeof window === 'undefined') return;
  window.apTrack?.search(text);
}
