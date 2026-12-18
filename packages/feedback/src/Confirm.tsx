/**
 * Confirm.tsx: the "are you sure?" step before something destructive happens.
 *
 * Where it lives: packages/feedback. Apps use it before a delete or any action that cannot
 * easily be undone. The Blue Design popup rules apply here: the primary action goes last, on the right.
 *
 * What it gives you: InlineConfirm asks inside the page, right where the button was, for
 * small actions. ConfirmSheet asks in a Sheet (popup) for bigger ones with a longer message.
 * Both take an optional word the person must type (for example the project name) before the
 * confirm button activates. wordMatches() does that check, ignoring case and spaces.
 *
 * Worth knowing: when a word is required, the confirm button stays disabled until the typed
 * word matches, so a stray click cannot confirm by accident. Pass the exact word, not a hint.
 */
import { Check, Trash2, Undo } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useFeedbackT } from './catalog';
import { Sheet } from './Sheet';
import { Btn, cx, levelColor, muted } from './ui';

/** True when `typed` matches the required word, ignoring case and surrounding spaces. */
export const wordMatches = (typed: string, word?: string) =>
  !word || typed.trim().toLowerCase() === word.trim().toLowerCase();

interface InlineProps {
  /** Short action label, e.g. "Delete project". */
  label: string;
  message?: ReactNode;
  /** Require this word to be typed before the confirm button enables. */
  word?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

/**
 * Inline danger confirm for irreversible actions. Click the trigger: the row swaps in place,
 * focus moves to the field (or the confirm button), Cancel and Escape put focus back on the trigger.
 */
export function InlineConfirm({ label, message, word, onConfirm, onCancel }: InlineProps) {
  const t = useFeedbackT();
  const [armed, setArmed] = useState(false);
  const [typed, setTyped] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const confirmBtn = useRef<HTMLButtonElement>(null);
  const hint = useId();
  const wasArmed = useRef(false);

  useEffect(() => {
    if (armed) (word ? field.current : confirmBtn.current)?.focus();
    else if (wasArmed.current) trigger.current?.focus();
    wasArmed.current = armed;
  }, [armed, word]);

  const disarm = () => {
    setArmed(false);
    setTyped('');
  };

  if (!armed) {
    return (
      <Btn
        ref={trigger}
        tone="danger"
        icon={<Trash2 className="size-4" aria-hidden />}
        onClick={() => setArmed(true)}
      >
        {label}
      </Btn>
    );
  }
  return (
    <fieldset
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          disarm();
          onCancel?.();
        }
      }}
      className="flex flex-wrap items-center gap-2 rounded-lg border p-2"
      style={{ borderColor: levelColor.error }}
    >
      <p className="min-w-0 flex-1 basis-48 text-sm">{message ?? 'This cannot be undone.'}</p>
      {word && (
        <label className="flex items-center gap-2 text-sm">
          <span className={muted} id={hint}>
            Type <b className="text-[var(--ap-text)]">{word}</b>
          </span>
          <input
            ref={field}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-describedby={hint}
            autoComplete="off"
            spellCheck={false}
            className="h-9 w-36 rounded-md border border-[var(--ap-border)] bg-transparent px-2"
          />
        </label>
      )}
      <Btn
        ref={confirmBtn}
        tone="danger"
        icon={<Check className="size-4" aria-hidden />}
        disabled={!wordMatches(typed, word)}
        onClick={() => {
          disarm();
          onConfirm();
        }}
      >
        {t('Feedback.Confirm.Ok.Action')}
      </Btn>
      <Btn
        icon={<Undo className="size-4" aria-hidden />}
        onClick={() => {
          disarm();
          onCancel?.();
        }}
      >
        {t('Feedback.Confirm.Cancel.Action')}
      </Btn>
    </fieldset>
  );
}

/** Modal confirm, for irreversible actions that affect other people. */
export function ConfirmSheet({
  open,
  title,
  message,
  word,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message?: ReactNode;
  word?: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const t = useFeedbackT();
  const [typed, setTyped] = useState('');
  useEffect(() => {
    if (!open) setTyped('');
  }, [open]);
  return (
    <Sheet open={open} onClose={onCancel} title={title} placement="centered">
      {message && <p className={cx('mb-3 text-sm', muted)}>{message}</p>}
      {word && (
        <label className="mb-3 block text-sm">
          <span className={muted}>
            Type <b className="text-[var(--ap-text)]">{word}</b> to continue
          </span>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="mt-1 h-10 w-full rounded-md border border-[var(--ap-border)] bg-transparent px-2"
          />
        </label>
      )}
      <div className="flex justify-end gap-2">
        <Btn icon={<Undo className="size-4" aria-hidden />} onClick={onCancel}>
          {t('Feedback.Confirm.Cancel.Action')}
        </Btn>
        <Btn
          tone="danger"
          icon={<Check className="size-4" aria-hidden />}
          disabled={!wordMatches(typed, word)}
          onClick={onConfirm}
        >
          {confirmLabel ?? t('Feedback.Confirm.Ok.Action')}
        </Btn>
      </div>
    </Sheet>
  );
}
