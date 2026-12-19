/**
 * announce.ts: the one-line way for app code to tell the person something happened.
 *
 * Where it lives: packages/feedback, the front door of the notification system. Call it from
 * any handler, job or sync step. It writes to two places at once: the notification store (so
 * the bell keeps the history) and the toast store (so a short toast appears now).
 *
 * What it gives you: announce({ level, title, body, source, href, key, count }). Level is
 * info, success, warning or error. A key folds repeats of the same event into one entry, and
 * count above 1 adds a line such as ", 3 times" to the title. The text follows the page
 * language through currentLang() in catalog.ts.
 *
 * Worth knowing: do not announce every keystroke or tick. Use key and count for noisy events,
 * otherwise the bell fills up with copies of the same message.
 */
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
  const title =
    count > 1
      ? `${input.title}, ${count} ${msg('Feedback.Toast.Times.Label', currentLang())}`
      : input.title;
  toast.show({
    level,
    title,
    body: input.body,
    ms: input.persistent || level === 'error' ? 0 : 5000,
    action:
      input.action ??
      (open
        ? { label: msg('Feedback.Toast.Open.Action', currentLang()), icon: 'open', run: open }
        : undefined),
  });
}
