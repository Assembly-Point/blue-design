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
 * the controls pick the language with pick() from kit.tsx.
 * Gotcha: every button has an icon, and the fold and unfold buttons carry their own labels, so the
 * panel can be collapsed without losing the draft.
 */
import { ChevronDown, ChevronUp, Mic, Send, Sparkles, Square, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { Btn, card, frosted, pick, tk } from '../kit';
import { type AssistantProps, AVATAR_ICON, PersonaChips, VoiceConsent } from './AssistantSettings';
import { assistantMessages } from './messages';
import type { Voice } from './voice';

export { type AssistantProps, PersonaChips, VoiceConsent } from './AssistantSettings';
export { assistantMessages } from './messages';

function Transcript({
  assistant,
  voice,
  lang,
}: Required<Pick<AssistantProps, 'assistant' | 'lang'>> & { voice?: Voice }) {
  const m = pick(assistantMessages, lang);
  const messages = useStore(assistant.store, (s) => s.messages);
  const avatar = useStore(assistant.store, (s) => s.persona.avatar);
  const end = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll on every message change
  useEffect(() => end.current?.scrollIntoView?.({ block: 'end' }), [messages]);
  if (messages.length === 0) return <p style={{ color: tk('mute'), margin: 0 }}>{m.empty}</p>;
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
            {x.text || (x.streaming ? m.thinking : '')}
            {x.error && <span style={{ color: tk('bad') }}>{x.error}</span>}
            {x.role === 'assistant' &&
              !x.streaming &&
              x.text &&
              voice?.consented &&
              voice.canSpeak && (
                <Btn
                  aria-label={m.readAloud}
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

function Composer({
  assistant,
  voice,
  lang,
}: Required<Pick<AssistantProps, 'assistant' | 'lang'>> & { voice?: Voice }) {
  const m = pick(assistantMessages, lang);
  const draft = useStore(assistant.store, (s) => s.draft);
  const busy = useStore(assistant.store, (s) => s.busy);
  const [listening, setListening] = useState<(() => void) | null>(null);
  const setDraft = (d: string) => assistant.store.setState({ draft: d });
  const submit = () => void assistant.send(draft);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      style={{ display: 'flex', gap: 6 }}
    >
      <input
        aria-label={m.placeholder}
        placeholder={m.placeholder}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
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
          aria-label={listening ? m.micOff : m.mic}
          icon={<Mic size={16} />}
          onClick={() => {
            if (listening) {
              listening();
              setListening(null);
              return;
            }
            const stop = voice.listen(
              lang,
              (t) => setDraft(t),
              () => setListening(null),
            );
            setListening(() => stop);
          }}
        />
      )}
      {busy ? (
        <Btn icon={<Square size={16} />} aria-label={m.stop} onClick={() => assistant.stop()} />
      ) : (
        <Btn primary type="submit" icon={<Send size={16} />} aria-label={m.send} />
      )}
    </form>
  );
}

/** Variant "dock": bottom bar over the app, folds to one line, frosted. */
export function AssistantDock({ assistant, voice, lang = 'fr' }: AssistantProps) {
  const m = pick(assistantMessages, lang);
  const open = useStore(assistant.store, (s) => s.open);
  const messages = useStore(assistant.store, (s) => s.messages);
  const [folded, setFolded] = useState(false);
  if (!open) return null;
  const last = messages[messages.length - 1];
  return (
    <aside
      aria-label={m.title}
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
          {m.title}
        </strong>
        <span style={{ display: 'inline-flex', gap: 4 }}>
          <Btn
            aria-label={folded ? m.unfold : m.fold}
            icon={folded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            onClick={() => setFolded((f) => !f)}
          />
          <Btn aria-label={m.close} icon={<X size={16} />} onClick={() => assistant.close()} />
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
  const m = pick(assistantMessages, lang);
  const open = useStore(assistant.store, (s) => s.open);
  if (!open) return null;
  return (
    <aside
      aria-label={m.title}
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
          {m.title}
        </strong>
        <Btn aria-label={m.close} icon={<X size={16} />} onClick={() => assistant.close()} />
      </header>
      <details>
        <summary style={{ cursor: 'pointer', fontSize: 13 }}>
          {m.tone} / {m.length} / {m.language}
        </summary>
        <PersonaChips assistant={assistant} lang={lang} />
        {voice && <VoiceConsent voice={voice} lang={lang} />}
      </details>
      <Transcript assistant={assistant} voice={voice} lang={lang} />
      <Composer assistant={assistant} voice={voice} lang={lang} />
    </aside>
  );
}
