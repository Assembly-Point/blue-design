import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { create } from 'zustand';
import { Button } from './Button';
import { cn } from './cn';

export type ToastKind = 'info' | 'success' | 'warning' | 'error';

export interface Notice {
  id: string;
  kind: ToastKind;
  title: string;
  body?: string;
  at: number;
  /** ms before it hides; 0 keeps it until dismissed. */
  duration: number;
}

interface NotificationState {
  /** Visible toasts. */
  toasts: Notice[];
  /** Everything notified this session, newest first, for a notification center. */
  history: Notice[];
  notify: (n: { kind?: ToastKind; title: string; body?: string; duration?: number }) => string;
  dismiss: (id: string) => void;
  clearHistory: () => void;
}

let seq = 0;

/** @deprecated Use the `notifications` store and `NotificationBell` from `@apds/feedback`. */
export const useNotifications = create<NotificationState>()((set) => ({
  toasts: [],
  history: [],
  notify: ({ kind = 'info', title, body, duration = 4000 }) => {
    const notice: Notice = { id: `n${++seq}`, kind, title, body, at: Date.now(), duration };
    set((s) => ({ toasts: [...s.toasts, notice], history: [notice, ...s.history].slice(0, 50) }));
    return notice.id;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clearHistory: () => set({ history: [] }),
}));

/** Call from anywhere, React or not. */
/** @deprecated Use `announce` from `@apds/feedback` (top-right toasts plus the notification inbox). */
export const notify = (n: Parameters<NotificationState['notify']>[0]) =>
  useNotifications.getState().notify(n);

const kinds = {
  info: { Icon: Info, color: 'text-acc' },
  success: { Icon: CheckCircle2, color: 'text-ok' },
  warning: { Icon: AlertTriangle, color: 'text-warn' },
  error: { Icon: XCircle, color: 'text-bad' },
} as const;

function ToastItem({ toast }: { toast: Notice }) {
  const dismiss = useNotifications((s) => s.dismiss);
  useEffect(() => {
    if (!toast.duration) return;
    const t = setTimeout(() => dismiss(toast.id), toast.duration);
    return () => clearTimeout(t);
  }, [toast.id, toast.duration, dismiss]);
  const { Icon, color } = kinds[toast.kind];
  return (
    <div
      role={toast.kind === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex w-80 max-w-[92vw] items-start gap-3 rounded-apds border border-line bg-panel p-3 shadow-lg"
    >
      <Icon className={cn('mt-0.5 size-5 shrink-0', color)} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">{toast.title}</div>
        {toast.body && <div className="text-sm text-mute">{toast.body}</div>}
      </div>
      <Button
        variant="ghost"
        className="px-1.5 py-1"
        icon={<X className="size-4" />}
        aria-label="Dismiss"
        onClick={() => dismiss(toast.id)}
      />
    </div>
  );
}

/** Mount once near the root. */
/** @deprecated Use `ToastHost` from `@apds/feedback`. */
export function Toaster() {
  const toasts = useNotifications((s) => s.toasts);
  return (
    <div
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}
