/**
 * index.ts: the public door of @blue-design/feedback. Apps import only from here.
 *
 * Where it lives: packages/feedback, the package root. Every component, hook, store and helper
 * the apps need is re-exported below, so a file deep inside the package can move without breaking
 * an app.
 *
 * What it gives you, grouped: the buttons and popups (AsyncButton, ConfirmSheet, InlineConfirm,
 * Sheet, ErrorBlock), the notification system (NotificationBell, announce, the store), the
 * toasts, the offline strip and pending queue, the push permission helpers, the async runner
 * and its hooks, the error report, and the message helpers for French and English.
 *
 * Worth knowing: add a new export here, not in an app. Demos.tsx is deliberately not
 * exported, because production code must not depend on demo data.
 */
export { AsyncButton } from './AsyncButton';
export { type ActionLog, createActionLog, describeControl, watchClicks } from './actionLog';
export { type AiPromptOptions, buildAiPrompt } from './aiPrompt';
export { type AnnounceInput, announce } from './announce';
export { type AsyncRunner, type AsyncState, type AsyncStatus, createAsyncRunner } from './async';
export { type BellVariant, NotificationBell } from './Bell';
export { ConfirmSheet, InlineConfirm, wordMatches } from './Confirm';
export { feedbackMessages, type Lang, useLang as useFeedbackLang } from './catalog';
export { ErrorBlock } from './ErrorBlock';
export { buildErrorReport, type ErrorContext } from './errorReport';
export {
  useAsync,
  useBackToClose,
  useFocusRestore,
  useFocusTrap,
  useOnline,
  usePendingCount,
  useStore,
} from './hooks';
export {
  filterInbox,
  groupByDay,
  type InboxFilter,
  type InboxGroup,
  type InboxRow,
  isFiltered,
  noFilter,
  relativeTime,
} from './inbox';
export { OfflineStrip } from './Offline';
export { PushPrompt } from './PushPrompt';
export { PushToggle } from './PushToggle';
export {
  type PushPermission,
  pushPermission,
  requestPushPermission,
  showSystemNotification,
} from './push';
export {
  type PushManagerLike,
  type PushSub,
  type PushSubscriptionJSON,
  subscribePush,
  unsubscribePush,
  urlBase64ToUint8Array,
} from './pushSubscribe';
export { createPendingQueue, type PendingQueue } from './queue';
export { ReconnectDialog, type ReconnectDialogProps, type ReconnectStat } from './ReconnectDialog';
export { ReconnectHost, type ReconnectHostProps } from './ReconnectHost';
export {
  type BarTone,
  barPercent,
  barTone,
  clampPercent,
  type LinkEvent,
  type LinkState,
  lastActivityLabel,
  linkTransition,
  retryDelay,
} from './reconnect-model';
export { redactSecrets, safeUrl } from './redact';
export { Sheet, type SheetProps } from './Sheet';
export {
  calm,
  createNotificationStore,
  type Level,
  mergeRemote,
  type Notification,
  type NotificationStore,
  type NotifyInput,
  notifications,
  parseInbox,
  watchStorageKey,
} from './store';
export { ToastHost, type ToastVariant } from './ToastHost';
export {
  createToastStore,
  type Toast,
  type ToastAction,
  type ToastInput,
  type ToastStore,
  toasts,
} from './toasts';
export { type PushStatus, usePushSubscription } from './usePushSubscription';
