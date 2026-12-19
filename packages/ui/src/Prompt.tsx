import { Check, CircleAlert, CircleHelp, Info, OctagonAlert, Trash2, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button, type ButtonVariant } from './Button';
import { cn } from './cn';
import { Dialog } from './Dialog';

export type PromptTone = 'question' | 'info' | 'warning' | 'danger';

export interface PromptChoice {
  id: string;
  label: string;
  icon: ReactNode;
  variant?: ButtonVariant;
}

export interface PromptProps {
  open: boolean;
  title: string;
  /** The question, or more detail under the title. */
  message?: ReactNode;
  /** Sets the big icon and its colour. */
  tone?: PromptTone;
  /** Answers, left to right. The primary one goes last (far right). */
  choices: PromptChoice[];
  /** Called with the chosen id. Closing with Escape, the X or the backdrop answers `dismissId`. */
  onChoose: (id: string) => void;
  /** Id reported when the person dismisses without choosing. Defaults to the first choice. */
  dismissId?: string;
}

const toneIcon: Record<PromptTone, { icon: ReactNode; cls: string }> = {
  question: { icon: <CircleHelp className="size-7" />, cls: 'text-acc bg-acc/15' },
  info: { icon: <Info className="size-7" />, cls: 'text-acc bg-acc/15' },
  warning: { icon: <CircleAlert className="size-7" />, cls: 'text-warn-ink bg-warn/15' },
  danger: { icon: <OctagonAlert className="size-7" />, cls: 'text-bad-ink bg-bad/15' },
};

/** Ready-made answer sets. Labels are English; pass your own `choices` for other languages. */
export const PROMPT_CHOICES = {
  yesNo: [
    { id: 'no', label: 'No', icon: <X className="size-4" />, variant: 'secondary' },
    { id: 'yes', label: 'Yes', icon: <Check className="size-4" />, variant: 'primary' },
  ],
  yesNoCancel: [
    { id: 'cancel', label: 'Cancel', icon: <X className="size-4" />, variant: 'ghost' },
    { id: 'no', label: 'No', icon: <X className="size-4" />, variant: 'secondary' },
    { id: 'yes', label: 'Yes', icon: <Check className="size-4" />, variant: 'primary' },
  ],
  confirmDelete: [
    { id: 'cancel', label: 'Cancel', icon: <X className="size-4" />, variant: 'secondary' },
    { id: 'delete', label: 'Delete', icon: <Trash2 className="size-4" />, variant: 'danger' },
  ],
} satisfies Record<string, PromptChoice[]>;

/** A popup that asks one question and returns the answer (Yes, No, Cancel...). Built on Dialog. */
export function Prompt({
  open,
  title,
  message,
  tone = 'question',
  choices,
  onChoose,
  dismissId,
}: PromptProps) {
  const t = toneIcon[tone];
  const fallback = dismissId ?? choices[0]?.id ?? '';
  return (
    <Dialog
      open={open}
      title={title}
      onClose={() => onChoose(fallback)}
      footer={choices.map((c) => (
        <Button key={c.id} variant={c.variant} icon={c.icon} onClick={() => onChoose(c.id)}>
          {c.label}
        </Button>
      ))}
    >
      <div className="flex items-start gap-4">
        <span
          aria-hidden
          className={cn('flex size-12 shrink-0 items-center justify-center rounded-full', t.cls)}
        >
          {t.icon}
        </span>
        {message ? <div className="min-w-0 pt-1 text-mute">{message}</div> : null}
      </div>
    </Dialog>
  );
}
