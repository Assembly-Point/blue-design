/**
 * AssistantUI.tsx: the chat panel of the assistant, in its dock and rail forms, plus its settings chips
 *
 * Context: this is what a person actually sees and types into. It shows the conversation, a message
 * box, the stop button while an answer streams, and the persona controls (tone, length, reply language,
 * name and avatar). The same conversation can be shown as a docked panel at the bottom of the screen
 * or as a slim side rail, which is why there are two shells over one body.
 * What it implements: AssistantDock and AssistantRail render the panel bound to an AssistantController
 * (see store.ts) through useStore, so they re-render as the reply streams. PersonaChips shows the
 * persona choices as chips. VoiceConsent asks once, in plain words, before the microphone or speaker
 * is used (see voice.ts). assistantMessages holds every visible string in French and English, and
 * the controls follow the app language through the catalog (defineMessages).
 * Gotcha: every button has an icon, and the fold and unfold buttons carry their own labels, so the
 * panel can be collapsed without losing the draft.
 */
import { ChevronDown, ChevronUp, Mic, Send, Sparkles, Square, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { Btn, card, frosted, tk } from '../kit';
import { type AssistantProps, AVATAR_ICON, PersonaChips, VoiceConsent } from './AssistantSettings';
import {
  IDLE_RECALL,
  isLeaveKey,
  type RecallState,
  recallOnArrow,
  sentPrompts,
} from './composerKeys';
import { useAssistantT } from './messages';
import type { Voice } from './voice';

export { type AssistantProps, PersonaChips, VoiceConsent } from './AssistantSettings';
export { assistantMessages } from './messages';

export function Transcript({
  assistant,
  voice,
  lang,
}: Required<Pick<AssistantProps, 'assistant' | 'lang'>> & { voice?: Voice }) {
  const t = useAssistantT(lang);
  const messages = useStore(assistant.store, (s) => s.messages);
  const avatar = useStore(assistant.store, (s) => s.persona.avatar);
  const end = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on every message change
  useEffect(() => end.current?.scrollIntoView?.({ block: 'end' }), [messages]);
  if (messages.length === 0)
    return <p style={{ color: tk('mute'), margin: 0 }}>{t('Assistant.Transcript.Empty')}</p>;
  return (
    <div role="log" aria-live="polite" style={{ display: 'grid', gap: 8, overflow: 'auto' }}>
      {messages.map((x) => (
        <div
          key={x.id}
          style={{
            display: 'flex',
            gap: 8,
            justifyContent: x.role === 'user' ? 'flex-end' : 'flex-start',
          }}
        >
          {x.role === 'assistant' && (
            <span aria-hidden style={{ color: tk('acc'), paddingTop: 2 }}>
              {AVATAR_ICON[avatar]}
            </span>
          )}
          <div
            style={{
              maxWidth: '85%',
              padding: '6px 10px',
              borderRadius: 10,
              background: x.role === 'user' ? tk('acc-solid') : tk('panel'),
              color: x.role === 'user' ? tk('acc-fg') : tk('fg'),
              border: `1px solid ${tk('line')}`,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}
          >
            {x.text || (x.streaming ? t('Assistant.Transcript.Thinking') : '')}
            {x.error && <span style={{ color: tk('bad') }}>{x.error}</span>}
            {x.role === 'assistant' &&
              !x.streaming &&
              x.text &&
              voice?.consented &&
              voice.canSpeak && (
                <Btn
                  aria-label={t('Assistant.Message.ReadAloud.Label')}
                  icon={<Volume2 size={14} />}
                  onClick={() => voice.speak(x.text, lang)}
                  style={{ marginLeft: 6, minHeight: 28, minWidth: 28, padding: 2 }}
                />
              )}
          </div>
        </div>
      ))}
      <div ref={end} />
    </div>
  );
}

export function Composer({
  assistant,
  voice,
  lang,
}: Required<Pick<AssistantProps, 'assistant' | 'lang'>> & { voice?: Voice }) {
  const t = useAssistantT(lang);
  const draft = useStore(assistant.store, (s) => s.draft);
  const busy = useStore(assistant.store, (s) => s.busy);
  const messages = useStore(assistant.store, (s) => s.messages);
  const [listening, setListening] = useState<(() => void) | null>(null);
  const recall = useRef<RecallState>(IDLE_RECALL);
  const setDraft = (d: string) => assistant.store.setState({ draft: d });
  const submit = () => void assistant.send(draft);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        recall.current = IDLE_RECALL;
        submit();
      }}
      style={{ display: 'flex', gap: 6 }}
    >
      <input
        aria-label={t('Assistant.Composer.Placeholder')}
        placeholder={t('Assistant.Composer.Placeholder')}
        value={draft}
        onChange={(e) => {
          recall.current = IDLE_RECALL;
          setDraft(e.target.value);
        }}
        onKeyDown={(e) => {
          if (isLeaveKey(e.key)) {
            e.preventDefault();
            e.stopPropagation();
            e.currentTarget.blur();
            return;
          }
          const input = e.currentTarget;
          const step = recallOnArrow(
            {
              key: e.key,
              value: input.value,
              selectionStart: input.selectionStart,
              selectionEnd: input.selectionEnd,
              ctrlKey: e.ctrlKey,
              metaKey: e.metaKey,
              altKey: e.altKey,
              shiftKey: e.shiftKey,
            },
            sentPrompts(messages),
            recall.current,
          );
          if (step === null) return;
          e.preventDefault();
          recall.current = step.state;
          setDraft(step.text);
        }}
        style={{
          flex: 1,
          minHeight: 40,
          padding: '0 12px',
          background: tk('bg'),
          color: tk('fg'),
          border: `1px solid ${tk('line')}`,
          borderRadius: 8,
          font: 'inherit',
        }}
      />
      {voice?.consented && voice.canListen && (
        <Btn
          pressed={!!listening}
          aria-label={
            listening ? t('Assistant.Composer.Mic.Stop.Label') : t('Assistant.Composer.Mic.Label')
          }
          icon={<Mic size={16} />}
          onClick={() => {
            if (listening) {
              listening();
              setListening(null);
              return;
            }
            const stop = voice.listen(
              lang,
              (text) => setDraft(text),
              () => setListening(null),
            );
            setListening(() => stop);
          }}
        />
      )}
      {busy ? (
        <Btn
          icon={<Square size={16} />}
          aria-label={t('Assistant.Composer.Stop.Label')}
          onClick={() => assistant.stop()}
        />
      ) : (
        <Btn
          primary
          type="submit"
          icon={<Send size={16} />}
          aria-label={t('Assistant.Composer.Send.Label')}
        />
      )}
    </form>
  );
}

/** Variant "dock": bottom bar over the app, folds to one line, frosted. */
export function AssistantDock({ assistant, voice, lang = 'fr' }: AssistantProps) {
  const t = useAssistantT(lang);
  const open = useStore(assistant.store, (s) => s.open);
  const messages = useStore(assistant.store, (s) => s.messages);
  const [folded, setFolded] = useState(false);
  if (!open) return null;
  const last = messages[messages.length - 1];
  return (
    <aside
      aria-label={t('Assistant.Panel.Title')}
      style={{
        ...frosted,
        position: 'fixed',
        left: 8,
        right: 8,
        bottom: 8,
        zIndex: 40,
        borderRadius: 12,
        padding: 10,
        display: 'grid',
        gap: 8,
        maxHeight: '60vh',
        color: tk('fg'),
      }}
    >
      <header
        style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'space-between' }}
      >
        <strong style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <Sparkles size={16} aria-hidden />
          {t('Assistant.Panel.Title')}
        </strong>
        <span style={{ display: 'inline-flex', gap: 4 }}>
          <Btn
            aria-label={
              folded ? t('Assistant.Panel.Unfold.Label') : t('Assistant.Panel.Fold.Label')
            }
            icon={folded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            onClick={() => setFolded((f) => !f)}
          />
          <Btn
            aria-label={t('Assistant.Panel.Close.Label')}
            icon={<X size={16} />}
            onClick={() => assistant.close()}
          />
        </span>
      </header>
      {folded ? (
        <p
          style={{
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: tk('mute'),
          }}
        >
          {last?.text}
        </p>
      ) : (
        <Transcript assistant={assistant} voice={voice} lang={lang} />
      )}
      <Composer assistant={assistant} voice={voice} lang={lang} />
    </aside>
  );
}

/** Variant "rail": right side panel, persona chips inside; full height on desktop. */
export function AssistantRail({ assistant, voice, lang = 'fr' }: AssistantProps) {
  const t = useAssistantT(lang);
  const open = useStore(assistant.store, (s) => s.open);
  if (!open) return null;
  return (
    <aside
      aria-label={t('Assistant.Panel.Title')}
      style={{
        ...card,
        display: 'grid',
        gridTemplateRows: 'auto auto 1fr auto',
        gap: 10,
        width: '100%',
        maxWidth: 380,
        height: 520,
      }}
    >
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
          <Sparkles size={16} aria-hidden />
          {t('Assistant.Panel.Title')}
        </strong>
        <Btn
          aria-label={t('Assistant.Panel.Close.Label')}
          icon={<X size={16} />}
          onClick={() => assistant.close()}
        />
      </header>
      <details>
        <summary style={{ cursor: 'pointer', fontSize: 13 }}>
          {t('Assistant.Persona.Tone.Label')} / {t('Assistant.Persona.Length.Label')} /{' '}
          {t('Assistant.Persona.Language.Label')}
        </summary>
        <PersonaChips assistant={assistant} lang={lang} />
        {voice && <VoiceConsent voice={voice} lang={lang} />}
      </details>
      <Transcript assistant={assistant} voice={voice} lang={lang} />
      <Composer assistant={assistant} voice={voice} lang={lang} />
    </aside>
  );
}
