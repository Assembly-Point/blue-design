import { currentLang, msg } from './catalog';
import { type Level, type NotificationStore, notifications } from './store';
import { type ToastAction, type ToastStore, toasts } from './toasts';

export interface AnnounceInput {
  level?: Level;
  title: string;
  /** How many identical messages this one stands for; above 1 the title gets ", 3 times". */
  count?: number;
  body?: string;
  source?: string;
  href?: string;
  onOpen?: () => void;
  /** Extra button on the toast, for example Undo. */
  action?: ToastAction;
  /** Keep the toast until dismissed (default for errors). */
  persistent?: boolean;
  /** Only add to the inbox, no toast. */
  silent?: boolean;
}

/** One call: files the notification in the inbox and pops a toast at the top right. */
export function announce(
  input: AnnounceInput,
  stores: { inbox?: NotificationStore; toasts?: ToastStore } = {},
): void {
  const inbox = stores.inbox ?? notifications;
  const toast = stores.toasts ?? toasts;
  const level = input.level ?? 'info';
  inbox.notify({
    level,
    title: input.title,
    body: input.body,
    source: input.source,
    href: input.href,
    onOpen: input.onOpen,
  });
  if (input.silent) return;
  const href = input.href;
  const open = input.onOpen ?? (href ? () => window.location.assign(href) : null);
  const count = input.count ?? 1;
  const title = count > 1 ? `${input.title}, ${count} ${msg('times', currentLang())}` : input.title;
  toast.show({
    level,
    title,
    body: input.body,
    ms: input.persistent || level === 'error' ? 0 : 5000,
    action:
      input.action ??
      (open ? { label: msg('open', currentLang()), icon: 'open', run: open } : undefined),
  });
}
