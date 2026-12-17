import { Bot, Compass, Leaf, Mic, Sparkles, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { useStore } from 'zustand';
import { Btn, card, type Lang, tk } from '../kit';
import { type AssistantKey, useAssistantT } from './messages';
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

const TONE_KEY: Record<Tone, AssistantKey> = {
  neutral: 'Assistant.Persona.Tone.Neutral.Label',
  friendly: 'Assistant.Persona.Tone.Friendly.Label',
  formal: 'Assistant.Persona.Tone.Formal.Label',
  playful: 'Assistant.Persona.Tone.Playful.Label',
};

const LENGTH_KEY: Record<Length, AssistantKey> = {
  short: 'Assistant.Persona.Length.Short.Label',
  balanced: 'Assistant.Persona.Length.Balanced.Label',
  detailed: 'Assistant.Persona.Length.Detailed.Label',
};

const LANGUAGE_KEY: Record<ReplyLanguage, AssistantKey> = {
  auto: 'Assistant.Persona.Language.Auto.Label',
  fr: 'Assistant.Persona.Language.Fr.Label',
  en: 'Assistant.Persona.Language.En.Label',
};

/** Style chips: tone, length, language, name, avatar. */
export function PersonaChips({ assistant, lang = 'fr' }: AssistantProps) {
  const t = useAssistantT(lang);
  const p = useStore(assistant.store, (s) => s.persona);
  const set = (x: Partial<Persona>) => assistant.setPersona(x);
  const row = { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' } as const;
  return (
    <div style={{ ...card, display: 'grid', gap: 10 }}>
      <fieldset style={row} aria-label={t('Assistant.Persona.Tone.Label')}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>
          {t('Assistant.Persona.Tone.Label')}
        </strong>
        {(Object.keys(TONE_KEY) as Tone[]).map((v) => (
          <Chip
            key={v}
            value={v}
            current={p.tone}
            label={t(TONE_KEY[v])}
            onPick={(x) => set({ tone: x })}
          />
        ))}
      </fieldset>
      <fieldset style={row} aria-label={t('Assistant.Persona.Length.Label')}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>
          {t('Assistant.Persona.Length.Label')}
        </strong>
        {(Object.keys(LENGTH_KEY) as Length[]).map((v) => (
          <Chip
            key={v}
            value={v}
            current={p.length}
            label={t(LENGTH_KEY[v])}
            onPick={(x) => set({ length: x })}
          />
        ))}
      </fieldset>
      <fieldset style={row} aria-label={t('Assistant.Persona.Language.Label')}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>
          {t('Assistant.Persona.Language.Label')}
        </strong>
        {(Object.keys(LANGUAGE_KEY) as ReplyLanguage[]).map((v) => (
          <Chip
            key={v}
            value={v}
            current={p.language}
            label={t(LANGUAGE_KEY[v])}
            onPick={(x) => set({ language: x })}
          />
        ))}
      </fieldset>
      <fieldset style={row} aria-label={t('Assistant.Persona.Avatar.Label')}>
        <strong style={{ fontSize: 12, color: tk('mute') }}>
          {t('Assistant.Persona.Avatar.Label')}
        </strong>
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
          aria-label={t('Assistant.Persona.Name.Label')}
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
  const t = useAssistantT(lang);
  const [pct, setPct] = useState<number | null>(null);
  const [, bump] = useState(0);
  if (voice.load === 'unsupported')
    return (
      <p style={{ color: tk('mute'), fontSize: 13 }}>{t('Assistant.Voice.Unsupported.Error')}</p>
    );
  const loading = pct !== null && pct < 100;
  return (
    <div style={{ ...card, display: 'grid', gap: 8 }}>
      <strong>{t('Assistant.Voice.Consent.Title')}</strong>
      <p style={{ margin: 0, color: tk('mute'), fontSize: 13 }}>
        {t('Assistant.Voice.Consent.Description')}
      </p>
      {loading && (
        <progress
          value={pct ?? 0}
          max={100}
          aria-label={t('Assistant.Voice.Loading')}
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
          {t('Assistant.Voice.Disable.Action')}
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
          {t('Assistant.Voice.Enable.Action')}
        </Btn>
      )}
    </div>
  );
}
