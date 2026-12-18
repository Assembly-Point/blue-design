import {
  getAudio,
  type Lang,
  SpeechButton,
  speechLabels,
  speechLocale,
  useSpeechRecognition,
} from '@blue-design/audio';
import { Badge, Button, Outline, sparkleBurst } from '@blue-design/ui';
import { Send, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Ds } from '../farm/xray';
import { useLang } from '../useLang';
import { answer, SAGE_SUGGESTIONS, type SageSource } from './berrySage';
import { useCommsT } from './catalog.comms';
import { useFarmPrefs } from './farmPrefs';

// The Berry Sage: a chat assistant that answers about Ferme Bleuet from the farm data (berrySage.ts).
// There is no model and no network: the same question always gets the same answer.

interface Message {
  id: number;
  from: 'me' | 'assistant';
  text: string;
  source?: SageSource;
}

const SOURCE_KEYS = {
  varieties: 'Demo.Sage.Source.Varieties.Label',
  fields: 'Demo.Sage.Source.Fields.Label',
  pies: 'Demo.Sage.Source.Pies.Label',
  buyers: 'Demo.Sage.Source.Buyers.Label',
  pests: 'Demo.Sage.Source.Pests.Label',
  dog: 'Demo.Sage.Source.Dog.Label',
  farm: 'Demo.Sage.Source.Farm.Label',
  none: 'Demo.Sage.Source.None.Label',
} as const;

/** A short pause so the shimmer is seen; the answer itself is instant and deterministic. */
const THINK_MS = 600;

let nextId = 1;

export function Assistant() {
  const t = useCommsT();
  const lang: Lang = useLang();
  const { units } = useFarmPrefs();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(false);
  const labels = speechLabels(lang);
  const speech = useSpeechRecognition({ lang: speechLocale(lang) });
  const box = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  // What was already typed before dictation started: the spoken words are added after it.
  const typedBefore = useRef('');

  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (speech.transcript) {
      setText([typedBefore.current, speech.transcript].filter(Boolean).join(' '));
    }
  }, [speech.transcript]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll whenever the thread changes
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [messages, thinking]);

  const send = (value: string) => {
    const q = value.trim();
    if (!q || thinking) return;
    speech.stop();
    setMessages((m) => [...m, { id: nextId++, from: 'me', text: q }]);
    setText('');
    setThinking(true);
    const speakReply = voiceReplies;
    timer.current = window.setTimeout(() => {
      const reply = answer(q, lang, units);
      setMessages((m) => [
        ...m,
        { id: nextId++, from: 'assistant', text: reply.text, source: reply.source },
      ]);
      setThinking(false);
      if (speakReply) void getAudio().narrator.speak(reply.text, { lang: speechLocale(lang) });
    }, THINK_MS);
  };

  const dictate = () => {
    if (!speech.listening) typedBefore.current = text.trim();
    speech.toggle();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const magic = focused || speech.listening || thinking;
  const hasText = text.trim().length > 0;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="m-0 mb-1.5 text-[clamp(28px,4vw,40px)] font-bold tracking-tight">
          {t('Demo.Sage.Title')}
        </h1>
        <p className="m-0 text-[1.0625rem] text-mute">{t('Demo.Sage.Intro.Description')}</p>
      </div>

      <div aria-live="polite" className="flex min-h-40 flex-col gap-3">
        {messages.length === 0 && !thinking && (
          <Ds name="Button">
            <div
              role="group"
              aria-label={t('Demo.Sage.Suggestions.Label')}
              className="flex flex-wrap gap-2"
            >
              {SAGE_SUGGESTIONS[lang].map((s) => (
                <Button
                  key={s}
                  pearl
                  icon={<Sparkles className="size-4" />}
                  onClick={() => send(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </Ds>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={
              m.from === 'me'
                ? 'max-w-[85%] self-end rounded-blue-design bg-acc-solid px-3.5 py-2 text-sm text-acc-fg'
                : 'flex max-w-[85%] flex-col items-start gap-1.5 self-start rounded-blue-design border border-line bg-panel px-3.5 py-2 text-sm'
            }
          >
            {m.text}
            {m.source && (
              <Badge tone="neutral">
                {t('Demo.Sage.Source.Label', { source: t(SOURCE_KEYS[m.source]) })}
              </Badge>
            )}
          </div>
        ))}
        {thinking && (
          <span className="blue-design-shimmer self-start px-1 py-2 text-sm font-medium">
            {t('Demo.Sage.Thinking.Loading')}
          </span>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={onSubmit} className="sticky bottom-4">
        <Ds name="Outline">
          <Outline active={magic}>
            <div className="blue-design-field flex items-end gap-2 rounded-blue-design border border-line bg-bg p-2">
              <span className="flex h-9 shrink-0 items-center pl-1" aria-hidden>
                <Sparkles className="size-5 text-mute" />
              </span>
              <textarea
                ref={box}
                rows={1}
                value={text}
                aria-label={t('Demo.Sage.Input.Label')}
                placeholder={
                  speech.listening
                    ? t('Demo.Sage.Input.Listening.Placeholder')
                    : t('Demo.Sage.Input.Placeholder')
                }
                onChange={(e) => setText(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    send(text);
                  }
                }}
                className="blue-design-bare max-h-40 min-h-9 min-w-0 flex-1 resize-none border-0 bg-transparent py-2 text-sm text-fg outline-none [field-sizing:content] placeholder:text-mute"
              />
              <SpeechButton speech={{ ...speech, toggle: dictate }} lang={lang} />
              <Button
                type="button"
                variant="ghost"
                pearl={voiceReplies}
                aria-pressed={voiceReplies}
                aria-label={labels.reply}
                title={labels.reply}
                className="size-11 min-h-11 min-w-11 p-0"
                icon={
                  voiceReplies ? (
                    <Volume2 className="size-5 shrink-0" />
                  ) : (
                    <VolumeX className="size-5 shrink-0" />
                  )
                }
                onClick={() => setVoiceReplies((v) => !v)}
              />
              <Button
                type="submit"
                variant="primary"
                aria-label={t('Demo.Sage.Send.Label')}
                disabled={!hasText || thinking}
                icon={<Send className="size-5 shrink-0" />}
                onClick={(e) => {
                  if (!hasText) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  sparkleBurst(r.left + r.width / 2, r.top + r.height / 2);
                }}
              />
            </div>
          </Outline>
        </Ds>
      </form>
    </div>
  );
}
