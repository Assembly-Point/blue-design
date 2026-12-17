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
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Compass,
  Leaf,
  Mic,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useStore } from 'zustand';
import { Btn, card, frosted, type Lang, pick, tk } from '../kit';
import type { AssistantController } from './store';
import { AVATARS, type Length, type Persona, type ReplyLanguage, type Tone } from './types';
import type { Voice } from './voice';

export const assistantMessages = {
  fr: {
    title: 'Assistant',
    placeholder: 'Posez une question',
    send: 'Envoyer',
    stop: 'Arrêter',
    close: 'Fermer',
    fold: 'Replier',
    unfold: 'Déplier',
    tone: 'Ton',
    length: 'Longueur',
    language: 'Langue',
    name: 'Nom',
    avatar: 'Avatar',
    tones: {
      neutral: 'Neutre',
      friendly: 'Chaleureux',
      formal: 'Formel',
      playful: 'Enjoué',
    } as Record<Tone, string>,
    lengths: { short: 'Court', balanced: 'Équilibré', detailed: 'Détaillé' } as Record<
      Length,
      string
    >,
    languages: { auto: 'Auto', fr: 'Français', en: 'English' } as Record<ReplyLanguage, string>,
    mic: 'Dicter',
    micOff: 'Arrêter la dictée',
    readAloud: 'Lire à voix haute',
    silence: 'Couper la voix',
    voiceTitle: 'Activer la voix',
    voiceBody:
      'Le micro et la synthèse vocale ne démarrent qu’avec votre accord. Rien n’est enregistré.',
    voiceOn: 'Activer',
    voiceOff: 'Désactiver',
    voiceLoading: 'Préparation de la voix',
    voiceUnsupported: 'La voix n’est pas disponible dans ce navigateur',
    empty: 'Aucun message',
    thinking: 'Réflexion',
  },
  en: {
    title: 'Assistant',
    placeholder: 'Ask a question',
    send: 'Send',
    stop: 'Stop',
    close: 'Close',
    fold: 'Fold',
    unfold: 'Unfold',
    tone: 'Tone',
    length: 'Length',
    language: 'Language',
    name: 'Name',
    avatar: 'Avatar',
    tones: {
      neutral: 'Neutral',
      friendly: 'Friendly',
      formal: 'Formal',
      playful: 'Playful',
    } as Record<Tone, string>,
    lengths: { short: 'Short', balanced: 'Balanced', detailed: 'Detailed' } as Record<
      Length,
      string
    >,
    languages: { auto: 'Auto', fr: 'Français', en: 'English' } as Record<ReplyLanguage, string>,
    mic: 'Dictate',
    micOff: 'Stop dictation',
    readAloud: 'Read aloud',
    silence: 'Silence',
    voiceTitle: 'Turn on voice',
    voiceBody:
      'The microphone and speech output start only with your consent. Nothing is recorded.',
    voiceOn: 'Turn on',
    voiceOff: 'Turn off',
    voiceLoading: 'Preparing voice',
    voiceUnsupported: 'Voice is not available in this browser',
    empty: 'No messages',
    thinking: 'Thinking',
  },
};

const AVATAR_ICON: Record<string, React.ReactNode> = {
  sparkles: <Sparkles size={16} />,
  bot: <Bot size={16} />,
  compass: <Compass size={16} />,
  leaf: <Leaf size={16} />,
};

export interface AssistantProps {
  assistant: AssistantController;
  voice?: Voice;
  lang?: Lang;
}

function Chip<T extends string>({
  value,
  current,
  label,
  onPick,
}: {
  value: T;
  current: T;
  label: string;
  onPick: (v: T) => void;
}) {
  return (
    <Btn
      pressed={value === current}
      icon={
        value === current ? (
          <span style={{ width: 8, height: 8, borderRadius: 4, background: 'currentColor' }} />
        ) : (
          <span style={{ width: 8, height: 8 }} />
        )
      }
      onClick={() => onPick(value)}
      style={{ minHeight: 32, padding: '4px 10px' }}
    >
      {label}
    </Btn>
  );
}

/** Style chips: tone, length, language, name, avatar. */
export function PersonaChips({ assistant, lang = 'fr' }: AssistantProps) {
  const m = pick(assistantMessages, lang);
  const p = useStore(assistant.store, (s) => s.persona);
  const set = (x: Partial<Persona>) => assistant.setPersona(x);
  const row = { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' } as const;
  return (
    <div style={{ ...card, display: 'grid', gap: 10 }}>
      <fieldset style={row} aria-label={m.tone}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>{m.tone}</strong>
        {(Object.keys(m.tones) as Tone[]).map((t) => (
          <Chip
            key={t}
            value={t}
            current={p.tone}
            label={m.tones[t]}
            onPick={(v) => set({ tone: v })}
          />
        ))}
      </fieldset>
      <fieldset style={row} aria-label={m.length}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>{m.length}</strong>
        {(Object.keys(m.lengths) as Length[]).map((t) => (
          <Chip
            key={t}
            value={t}
            current={p.length}
            label={m.lengths[t]}
            onPick={(v) => set({ length: v })}
          />
        ))}
      </fieldset>
      <fieldset style={row} aria-label={m.language}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>{m.language}</strong>
        {(Object.keys(m.languages) as ReplyLanguage[]).map((t) => (
          <Chip
            key={t}
            value={t}
            current={p.language}
            label={m.languages[t]}
            onPick={(v) => set({ language: v })}
          />
        ))}
      </fieldset>
      <fieldset style={row} aria-label={m.avatar}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>{m.avatar}</strong>
        {AVATARS.map((a) => (
          <Btn
            key={a}
            pressed={p.avatar === a}
            aria-label={a}
            icon={AVATAR_ICON[a]}
            onClick={() => set({ avatar: a })}
          />
        ))}
        <input
          aria-label={m.name}
          value={p.name}
          onChange={(e) => set({ name: e.target.value })}
          style={{
            flex: 1,
            minWidth: 100,
            minHeight: 36,
            padding: '0 10px',
            background: tk('bg'),
            color: tk('fg'),
            border: `1px solid ${tk('line')}`,
            borderRadius: 8,
            font: 'inherit',
          }}
        />
      </fieldset>
    </div>
  );
}

/** Explicit consent card with load progress; hidden voice buttons stay disabled until it is accepted. */
export function VoiceConsent({
  voice,
  lang = 'fr',
  onChange,
}: {
  voice: Voice;
  lang?: Lang;
  onChange?: () => void;
}) {
  const m = pick(assistantMessages, lang);
  const [pct, setPct] = useState<number | null>(null);
  const [, bump] = useState(0);
  if (voice.load === 'unsupported')
    return <p style={{ color: tk('mute'), fontSize: 13 }}>{m.voiceUnsupported}</p>;
  const loading = pct !== null && pct < 100;
  return (
    <div style={{ ...card, display: 'grid', gap: 8 }}>
      <strong>{m.voiceTitle}</strong>
      <p style={{ margin: 0, color: tk('mute'), fontSize: 13 }}>{m.voiceBody}</p>
      {loading && (
        <progress
          value={pct ?? 0}
          max={100}
          aria-label={m.voiceLoading}
          style={{ width: '100%' }}
        />
      )}
      {voice.consented ? (
        <Btn
          icon={<VolumeX size={16} />}
          onClick={() => {
            voice.revoke();
            setPct(null);
            bump((x) => x + 1);
            onChange?.();
          }}
        >
          {m.voiceOff}
        </Btn>
      ) : (
        <Btn
          primary
          icon={<Mic size={16} />}
          disabled={loading}
          onClick={async () => {
            await voice.consent(setPct);
            bump((x) => x + 1);
            onChange?.();
          }}
        >
          {m.voiceOn}
        </Btn>
      )}
    </div>
  );
}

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
