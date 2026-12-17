import { Bot, Compass, Leaf, Mic, Sparkles, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useStore } from 'zustand';
import { Btn, card, type Lang, pick, tk } from '../kit';
import { assistantMessages } from './messages';
import type { AssistantController } from './store';
import { AVATARS, type Length, type Persona, type ReplyLanguage, type Tone } from './types';
import type { Voice } from './voice';

export const AVATAR_ICON: Record<string, React.ReactNode> = {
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
