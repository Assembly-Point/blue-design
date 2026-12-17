/**
 * PushNotifications.tsx: the system-notification switch shown in the Settings window.
 *
 * Context: the switch needs the server's VAPID public key. GET /push/key answers 503 when the
 * server has no key, and then PushToggle shows its disabled state with the explanation.
 * Gotcha: nothing is rendered until the key request ends, so the switch never flashes as disabled.
 */
import { PUSH_API_BASE, PushToggle } from '@apds/feedback';
import { useEffect, useState } from 'react';

export function PushNotifications() {
  const [publicKey, setPublicKey] = useState<string | undefined>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`${PUSH_API_BASE}/key`)
      .then((res) => (res.ok ? (res.json() as Promise<{ publicKey?: string }>) : null))
      .then((body) => {
        if (alive) setPublicKey(body?.publicKey);
      })
      .catch(() => undefined)
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!ready) return null;
  return <PushToggle vapidPublicKey={publicKey} />;
}
