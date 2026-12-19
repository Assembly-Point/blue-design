/**
 * NodeAssistant.tsx: the assistant tab of the graph panel, a rule-based prompt box and quick-action chips.
 *
 * Context: NodeEditorPanel shows this as its assistant tab. The app passes the chips and handles each
 * action (problems, tidy, run, undo, history) the same way the menus do.
 * What it does: a prompt box (Enter sends, Shift+Enter adds a line, Escape clears, ArrowUp and ArrowDown
 * recall the sent prompts) and a message list above it. assistantReply.ts answers each prompt with a
 * fixed rule: no model and no network. An unknown prompt gets the list of actions as chips.
 * Gotcha: the reply text is a catalog key translated here, so it follows the page language.
 */
import {
  IDLE_RECALL,
  isLeaveKey,
  type RecallState,
  recallOnArrow,
  sentPrompts,
} from '@blue-design/systems';
import type { LucideIcon } from 'lucide-react';
import { Send } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { type AssistantAction, answerPrompt } from './assistantReply';
import { type ChartsMsgKey, useT } from './catalog';

export interface AssistantChip {
  id: string;
  icon: LucideIcon;
  labelKey: ChartsMsgKey;
  action: AssistantAction;
}

export interface NodeAssistantProps {
  chips: AssistantChip[];
  /** Runs an action the person asked for, from a chip or from a prompt. */
  onAction: (action: AssistantAction) => void;
}

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  /** The reply that lists what the assistant can do; it shows the chips under the text. */
  help: boolean;
}

export function NodeAssistant({ chips, onAction }: NodeAssistantProps) {
  const t = useT();
  const inputId = useId();
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [recall, setRecall] = useState<RecallState>(IDLE_RECALL);
  const nextId = useRef(0);
  const logRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const log = logRef.current;
    if (log && messages.length) log.scrollTop = log.scrollHeight;
  }, [messages]);

  const send = () => {
    const prompt = text.trim();
    if (!prompt) return;
    const reply = answerPrompt(prompt);
    const id = nextId.current;
    nextId.current += 2;
    setMessages((m) => [
      ...m,
      { id, role: 'user', text: prompt, help: false },
      { id: id + 1, role: 'assistant', text: t(reply.key), help: reply.action === null },
    ]);
    setText('');
    setRecall(IDLE_RECALL);
    if (reply.action) onAction(reply.action);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
      return;
    }
    if (isLeaveKey(e.key)) {
      setText('');
      setRecall(IDLE_RECALL);
      return;
    }
    const box = e.currentTarget;
    const step = recallOnArrow(
      {
        key: e.key,
        value: box.value,
        selectionStart: box.selectionStart,
        selectionEnd: box.selectionEnd,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        shiftKey: e.shiftKey,
      },
      sentPrompts(messages),
      recall,
    );
    if (!step) return;
    e.preventDefault();
    setRecall(step.state);
    setText(step.text);
  };

  const chipButton = (c: AssistantChip) => {
    const Icon = c.icon;
    return (
      <button
        key={c.id}
        type="button"
        onClick={() => onAction(c.action)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-transparent px-3 text-[var(--ap-text)] hover:bg-[var(--ap-hover)] active:bg-[var(--ap-press)]"
      >
        <Icon size={16} aria-hidden="true" />
        {t(c.labelKey)}
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      {messages.length > 0 && (
        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-label={t('Charts.NodeEditor.Assistant.Log')}
          className="flex max-h-64 flex-col gap-2 overflow-y-auto"
        >
          {messages.map((m) => (
            <div
              key={m.id}
              className={
                m.role === 'user'
                  ? 'max-w-[85%] self-end rounded-md bg-[var(--ap-hover)] px-3 py-2 text-[var(--ap-text)]'
                  : 'max-w-[85%] self-start px-3 py-2 text-[var(--ap-text-muted)]'
              }
            >
              <p className="m-0 break-words">{m.text}</p>
              {m.help && (
                <div
                  role="group"
                  aria-label={t('Charts.NodeEditor.Assistant.Chips')}
                  className="mt-2 flex flex-wrap gap-2"
                >
                  {chips.map(chipButton)}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      <form onSubmit={submit} className="flex items-end gap-2">
        <label htmlFor={inputId} className="sr-only">
          {t('Charts.NodeEditor.Assistant.Prompt')}
        </label>
        <textarea
          id={inputId}
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setRecall(IDLE_RECALL);
          }}
          onKeyDown={onKeyDown}
          placeholder={t('Charts.NodeEditor.Assistant.Prompt')}
          // On phones the on-screen keyboard covers the bottom of the sheet: bring the box into view.
          onFocus={(e) => e.currentTarget.scrollIntoView({ block: 'center' })}
          className="min-h-11 min-w-0 flex-1 resize-none rounded-md border border-line bg-[var(--ap-bg)] px-3 py-2 text-[var(--ap-text)]"
        />
        <button
          type="submit"
          aria-label={t('Charts.NodeEditor.Assistant.Send')}
          title={t('Charts.NodeEditor.Assistant.Send')}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border border-line bg-transparent text-[var(--ap-text)] hover:bg-[var(--ap-hover)] active:bg-[var(--ap-press)]"
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
      <div
        role="group"
        aria-label={t('Charts.NodeEditor.Assistant.Chips')}
        className="flex flex-wrap gap-2"
      >
        {chips.map(chipButton)}
      </div>
    </div>
  );
}
