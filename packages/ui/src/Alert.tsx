/**
 * Alert.tsx: an inline message that stays on the page (a notice, a warning, an error, a success).
 *
 * Where it lives: packages/ui. Use it for a message that belongs to the content around it. For a
 * short message that disappears, use the toast in @blue-design/feedback. For a question that needs an
 * answer, use Dialog.
 *
 * What it gives you: four tones (info, success, warning, danger), each with its own icon and
 * colour, so the meaning never relies on colour alone. A title is optional, and an action slot
 * sits at the end. Warnings and errors use role="alert" so screen readers announce them at once;
 * the others use role="status" and wait for a pause.
 *
 * Worth knowing: the tone sets the colour of the border and icon only. The background stays the
 * panel colour, so text keeps its contrast in light and dark mode.
 */
import { AlertTriangle, CheckCircle2, CircleX, Info, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  /** Optional action at the end, for example a Button "Retry". */
  action?: ReactNode;
  className?: string;
}

const TONE: Record<AlertTone, { icon: LucideIcon; color: string }> = {
  info: { icon: Info, color: 'var(--ap-info)' },
  success: { icon: CheckCircle2, color: 'var(--ap-ok)' },
  warning: { icon: AlertTriangle, color: 'var(--ap-warn)' },
  danger: { icon: CircleX, color: 'var(--ap-danger)' },
};

export function Alert({ tone = 'info', title, children, action, className }: AlertProps) {
  const { icon: Icon, color } = TONE[tone];
  const urgent = tone === 'warning' || tone === 'danger';
  return (
    <div
      role={urgent ? 'alert' : 'status'}
      style={{ borderColor: color }}
      className={cn(
        'flex items-start gap-3 rounded-blue-design-sm border-[length:var(--ap-border-width)] bg-panel p-3 text-sm text-fg',
        className,
      )}
    >
      <Icon aria-hidden="true" size={18} className="mt-0.5 shrink-0" style={{ color }} />
      <div className="min-w-0 flex-1">
        {title && <div className="font-semibold">{title}</div>}
        <div className="break-words text-mute">{children}</div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
