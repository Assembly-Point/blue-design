import { useCallback, useEffect, useState } from 'react';
import { pushPermission, requestPushPermission } from './push';
import { type RegistrationLike, subscribePush, unsubscribePush } from './pushSubscribe';

export type PushStatus =
  | 'unsupported'
  | 'unconfigured'
  | 'denied'
  | 'off'
  | 'on'
  | 'busy'
  | 'error';

/**
 * Current service worker registration, or null when none is installed.
 * Uses getRegistration, not ready: ready never resolves when no worker was registered.
 */
async function currentRegistration(): Promise<RegistrationLike | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  if (typeof window === 'undefined' || !('PushManager' in window)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  return (reg as unknown as RegistrationLike | undefined) ?? null;
}

/**
 * Tracks whether this browser receives Web Push and switches it on or off.
 * enable() must run from a click: it asks for notification permission first.
 * Without a VAPID public key or a service worker the hook reports 'unconfigured' and never subscribes.
 */
export function usePushSubscription(vapidPublicKey?: string) {
  const [status, setStatus] = useState<PushStatus>('busy');

  useEffect(() => {
    let alive = true;
    (async () => {
      const perm = pushPermission();
      if (perm === 'unsupported') return alive && setStatus('unsupported');
      if (!vapidPublicKey) return alive && setStatus('unconfigured');
      if (perm === 'denied') return alive && setStatus('denied');
      const reg = await currentRegistration();
      if (!reg) return alive && setStatus('unconfigured');
      const sub = perm === 'granted' ? await reg.pushManager.getSubscription() : null;
      if (alive) setStatus(sub ? 'on' : 'off');
    })().catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
    };
  }, [vapidPublicKey]);

  const enable = useCallback(async () => {
    if (!vapidPublicKey) return;
    setStatus('busy');
    try {
      const perm = await requestPushPermission();
      if (perm === 'denied') return setStatus('denied');
      if (perm !== 'granted') return setStatus('off');
      const reg = await currentRegistration();
      if (!reg) return setStatus('unconfigured');
      await subscribePush(reg, vapidPublicKey);
      setStatus('on');
    } catch {
      setStatus('error');
    }
  }, [vapidPublicKey]);

  const disable = useCallback(async () => {
    setStatus('busy');
    try {
      const reg = await currentRegistration();
      if (reg) await unsubscribePush(reg);
      setStatus('off');
    } catch {
      setStatus('error');
    }
  }, []);

  return { status, enable, disable };
}
