/**
 * pushSubscribe.ts: the browser side of Web Push.
 * It asks the service worker's PushManager for a subscription, then tells the Worker
 * (POST /design/api/push/subscribe or /unsubscribe) so the server keeps the list.
 * The functions take their dependencies as arguments, so tests can run them with a fake PushManager and fake fetch.
 */

export const PUSH_API_BASE = '/design/api/push';

/** The part of a PushSubscription the server needs (its toJSON form). */
export interface PushSubscriptionJSON {
  endpoint: string;
  keys?: { p256dh?: string; auth?: string };
}

/** The part of PushSubscription this module uses. */
export interface PushSub extends PushSubscriptionJSON {
  toJSON(): PushSubscriptionJSON;
  unsubscribe(): Promise<boolean>;
}

/** The part of PushManager this module uses. */
export interface PushManagerLike {
  getSubscription(): Promise<PushSub | null>;
  subscribe(options: { userVisibleOnly: true; applicationServerKey: Uint8Array }): Promise<PushSub>;
}

/** Only the field of a ServiceWorkerRegistration this module uses. */
export interface RegistrationLike {
  pushManager: PushManagerLike;
}

/** POSTs JSON and throws when the server does not answer 2xx. Injected so tests need no network. */
export type PostJson = (path: string, body: unknown) => Promise<void>;

/** Default poster: same-origin fetch to the Worker. */
export const postJson: PostJson = async (path, body) => {
  const res = await fetch(`${PUSH_API_BASE}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`push ${path} failed: ${res.status}`);
};

/** Converts a URL-safe base64 VAPID public key into the bytes PushManager expects. */
export function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padded = base64
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const raw = atob(padded);
  return Uint8Array.from(raw, (ch) => ch.charCodeAt(0));
}

/**
 * Subscribes this browser (reusing an existing subscription) and stores it on the server.
 * Call only after the person has granted notification permission.
 */
export async function subscribePush(
  registration: RegistrationLike,
  vapidPublicKey: string,
  post: PostJson = postJson,
): Promise<PushSubscriptionJSON> {
  const manager = registration.pushManager;
  const sub =
    (await manager.getSubscription()) ??
    (await manager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
    }));
  const json = sub.toJSON();
  await post('/subscribe', json);
  return json;
}

/**
 * Removes this browser's subscription on the server, then in the browser.
 * Returns false when there was nothing to remove.
 */
export async function unsubscribePush(
  registration: RegistrationLike,
  post: PostJson = postJson,
): Promise<boolean> {
  const sub = await registration.pushManager.getSubscription();
  if (!sub) return false;
  await post('/unsubscribe', { endpoint: sub.endpoint });
  return sub.unsubscribe();
}
