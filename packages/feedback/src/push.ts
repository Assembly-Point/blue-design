/**
 * push.ts: the browser's system notification permission, wrapped so the rest of the kit can
 * ignore the browser differences.
 *
 * Where it lives: packages/feedback. PushPrompt.tsx asks for permission from a button, and
 * announce or a job can show a system notification once it is allowed.
 *
 * What it gives you: pushPermission() reports granted, denied, default or unsupported (no
 * Notification API). requestPushPermission() asks the browser. showSystemNotification() shows
 * an OS-level notification and returns false when it cannot.
 *
 * Worth knowing: call requestPushPermission only from a click or key handler, because browsers
 * block prompts that are not tied to a user gesture. A denied answer is final in most browsers,
 * so explain the benefit before the person is asked.
 */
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
