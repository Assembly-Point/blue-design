/**
 * sw-register.ts: registers the offline service worker (dist/design/sw.js) in production only.
 * Problem: the wiki should open from its cached shell with no connection, and a new build must wait for the person.
 * What it does: registers the worker at /design/, reports a waiting worker through onUpdate, and applyUpdate()
 * posts SKIP_WAITING and reloads once the new worker takes control (the Reload button of the new-version banner).
 * Gotcha: in development the worker would cache stale code, so nothing registers unless import.meta.env.PROD.
 */

export type UpdateListener = (apply: () => void) => void;

export function registerServiceWorker(onUpdate: UpdateListener = () => {}): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/design/sw.js', { scope: '/design/' })
      .then((reg) => watchRegistration(reg, () => !!navigator.serviceWorker.controller, onUpdate))
      .catch(() => {});
  });
}

/**
 * Reports a worker that is waiting for the page to be closed (or already installed on top of a controlled page).
 * isControlled is a getter so a late controller is seen at the moment a worker finishes installing.
 */
export function watchRegistration(
  reg: Pick<ServiceWorkerRegistration, 'waiting' | 'installing' | 'addEventListener'>,
  isControlled: () => boolean,
  onUpdate: UpdateListener,
): void {
  const notify = (worker: ServiceWorker) => onUpdate(() => applyUpdate(worker));
  if (reg.waiting && isControlled()) notify(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const next = reg.installing;
    next?.addEventListener('statechange', () => {
      if (next.state === 'installed' && isControlled()) notify(next);
    });
  });
}

/** Tells the waiting worker to take over, then reloads when the new worker controls the page. */
export function applyUpdate(worker: ServiceWorker): void {
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    reloaded = true;
    location.reload();
  });
  worker.postMessage({ type: 'SKIP_WAITING' });
}
