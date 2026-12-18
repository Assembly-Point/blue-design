/**
 * NodeAssistant.tsx: the prompt box and quick-action chips of the graph panel's assistant tab.
 *
 * Context: NodeEditorPanel shows this as its assistant tab. The app passes the chips; each chip
 * runs one real graph action (for example opening the problems tab), the same way the menus do.
 * What it does: a text box that answers nothing yet (no model is called here) and a row of chips.
 * Gotcha: submitting text only shows the empty-state hint. It must never fetch or invent an answer.
 */
import type { LucideIcon } from 'lucide-react';
import { Send } from 'lucide-react';
import { type FormEvent, useId, useState } from 'react';
import { type ChartsMsgKey, useT } from './catalog';

export interface AssistantChip {
  id: string;
  icon: LucideIcon;
  labelKey: ChartsMsgKey;
  onRun: () => void;
}

export interface NodeAssistantProps {
  chips: AssistantChip[];
}

export function NodeAssistant({ chips }: NodeAssistantProps) {
  const t = useT();
  const inputId = useId();
  const [text, setText] = useState('');
  const [hint, setHint] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (text.trim()) setHint(true);
  };

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={submit} className="flex items-center gap-2">
        <label htmlFor={inputId} className="sr-only">
          {t('Charts.NodeEditor.Assistant.Prompt')}
        </label>
        <input
          id={inputId}
          type="text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setHint(false);
          }}
          placeholder={t('Charts.NodeEditor.Assistant.Prompt')}
          // On phones the on-screen keyboard covers the bottom of the sheet: bring the box into view.
          onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'center' })}
          className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-[var(--ap-bg)] px-3 text-[var(--ap-text)]"
        />
        <button
          type="submit"
          aria-label={t('Charts.NodeEditor.Assistant.Send')}
          title={t('Charts.NodeEditor.Assistant.Send')}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line bg-transparent text-[var(--ap-text)] hover:bg-[var(--ap-hover)]"
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      {hint && (
        <p role="status" className="m-0 text-[var(--ap-text-muted)]">
          {t('Charts.NodeEditor.Assistant.Hint')}
        </p>
      )}
      <div
        role="group"
        aria-label={t('Charts.NodeEditor.Assistant.Chips')}
        className="flex flex-wrap gap-2"
      >
        {chips.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.id}
              type="button"
              onClick={c.onRun}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-transparent px-3 text-[var(--ap-text)] hover:bg-[var(--ap-hover)]"
            >
              <Icon size={16} aria-hidden="true" />
              {t(c.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
