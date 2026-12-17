export type PushPermission = NotificationPermission | 'unsupported';

export function pushPermission(): PushPermission {
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
}

/**
 * Ask for notification permission. Call only from a click or key handler:
 * browsers block prompts that are not tied to a user gesture.
 */
export async function requestPushPermission(): Promise<PushPermission> {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission !== 'default') return Notification.permission;
  return Notification.requestPermission();
}

/** Shows a system notification when allowed; returns false when it cannot. */
export function showSystemNotification(title: string, options?: NotificationOptions): boolean {
  if (pushPermission() !== 'granted') return false;
  new Notification(title, options);
  return true;
}
