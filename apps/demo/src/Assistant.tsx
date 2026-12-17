/**
 * Assistant.tsx: a chat-style input demo, the "ask the assistant" page at /design/demo/assistant.
 *
 * Where it lives: apps/demo/src, one route in router.tsx, linked from the demo's side navigation.
 * Problem: APDS needs a polished prompt box (text, voice, suggestions, send) that feels alive
 * without a real model behind it. This page shows the pattern so each app can copy it.
 * What it does: a message list, suggestion chips, a text field with a send button, and a voice
 * button that drives a live mic-level meter (useMicLevel). Replies come from a fixed list.
 * Gotcha: the replies are canned on purpose ("there is no model behind it"). Do not read this
 * page as a real assistant. Wire a real backend before shipping it.
 */
import { Button, MagicOutline, sparkleBurst, useMicLevel } from '@apds/ui';
import { Mic, MicOff, Send, Sparkles } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';

interface Message {
  id: number;
  from: 'me' | 'assistant';
  text: string;
}

const SUGGESTIONS = ['Describe my latest photo', 'Tag the beach photos', 'What changed this week?'];

// Canned replies: this page demos the input, there is no model behind it.
const REPLIES = [
  'Done. I wrote a short description and three tags, ready for you to review.',
  'Found 12 photos. 9 are already described, 3 are waiting for you.',
  'Two components were added and one variant was vetoed since Monday.',
];

let nextId = 1;

export function Assistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const mic = useMicLevel(listening);
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll whenever the thread changes
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [messages, thinking]);

  const send = (value: string) => {
    const q = value.trim();
    if (!q || thinking) return;
    setMessages((m) => [...m, { id: nextId++, from: 'me', text: q }]);
    setText('');
    setListening(false);
    setThinking(true);
    timer.current = window.setTimeout(() => {
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)] as string;
      setMessages((m) => [...m, { id: nextId++, from: 'assistant', text: reply }]);
      setThinking(false);
    }, 1600);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const magic = focused || listening || thinking;
  const hasText = text.trim().length > 0;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="m-0 mb-1.5 text-[clamp(28px,4vw,40px)] font-bold tracking-tight">
          Assistant
        </h1>
        <p className="m-0 text-[1.0625rem] text-mute">
          Click the box, type, or use your voice. The outline shimmers while it listens or thinks.
        </p>
      </div>

      <div aria-live="polite" className="flex min-h-40 flex-col gap-3">
        {messages.length === 0 && !thinking && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Button
                key={s}
                variant="pearl"
                icon={<Sparkles className="size-4" />}
                onClick={() => send(s)}
              >
                {s}
              </Button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.from === 'me'
                ? 'max-w-[85%] self-end rounded-apds bg-acc-solid px-3.5 py-2 text-sm text-acc-fg'
                : 'max-w-[85%] self-start rounded-apds border border-line bg-panel px-3.5 py-2 text-sm'
            }
          >
            {m.text}
          </div>
        ))}
        {thinking && (
          <span className="apds-shimmer self-start px-1 py-2 text-sm font-medium">Thinking</span>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={onSubmit} className="sticky bottom-4">
        <MagicOutline active={magic} getLevel={listening && !mic.error ? mic.getLevel : undefined}>
          <div className="apds-field flex items-end gap-2 rounded-apds border border-line bg-bg p-2">
            <Sparkles className="mt-2 ml-1 size-4 shrink-0 text-mute" aria-hidden />
            <textarea
              ref={box}
              rows={1}
              value={text}
              aria-label="Ask the assistant"
              placeholder={listening ? 'Listening' : 'Ask me anything'}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send(text);
                }
              }}
              className="apds-bare max-h-40 min-h-9 min-w-0 flex-1 resize-none border-0 bg-transparent py-2 text-sm text-fg outline-none [field-sizing:content] placeholder:text-mute"
            />
            <Button
              type="button"
              variant={listening ? 'pearl' : 'ghost'}
              aria-pressed={listening}
              aria-label={listening ? 'Stop voice' : 'Start voice'}
              icon={listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
              onClick={() => setListening((v) => !v)}
            />
            <Button
              type="submit"
              variant="primary"
              aria-label="Send"
              disabled={!hasText || thinking}
              icon={<Send className="size-4" />}
              onClick={(e) => {
                if (!hasText) return;
                const r = e.currentTarget.getBoundingClientRect();
                sparkleBurst(r.left + r.width / 2, r.top + r.height / 2);
              }}
            />
          </div>
        </MagicOutline>
        {mic.error && (
          <p className="m-0 mt-2 text-sm text-bad">
            {mic.error === 'denied'
              ? 'Microphone blocked. Allow it in the browser to try.'
              : 'This browser has no microphone access.'}
          </p>
        )}
      </form>
    </div>
  );
}
