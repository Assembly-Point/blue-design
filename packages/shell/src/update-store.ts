/**
 * update-store.ts: holds the "a new service worker is waiting" state for the update banner.
 * Problem: the service worker finds a new build in the background, but only the page can show the banner.
 * What it implements: setUpdateWaiting(apply) stores the apply callback (or null to clear it) and notifies
 * subscribers; SwUpdateBanner reads it through useSyncExternalStore.
 * Gotcha: apply must only be called from the Reload button, after canReload has said yes.
 */

export type ApplyUpdate = () => void;

let waiting: ApplyUpdate | null = null;
const listeners = new Set<() => void>();

export function setUpdateWaiting(apply: ApplyUpdate | null): void {
  waiting = apply;
  for (const listener of listeners) listener();
}

export function getUpdateWaiting(): ApplyUpdate | null {
  return waiting;
}

export function subscribeUpdateWaiting(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
