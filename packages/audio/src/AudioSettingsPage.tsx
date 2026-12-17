import { Button, cn } from '@apds/ui';
import { Music, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';
import type { AudioEngine } from './engine';
import { getAudio, useAudioSettings } from './hooks';
import { detectLang, type Lang, type MsgKey, t } from './messages';
import { type BusName, type ChannelState, DEFAULT_SETTINGS } from './settings';

const ROWS: { bus: BusName; key: MsgKey; icon: ReactNode }[] = [
  { bus: 'music', key: 'music', icon: <Music className="size-4" aria-hidden /> },
  { bus: 'sfx', key: 'sfx', icon: <Volume2 className="size-4" aria-hidden /> },
];

interface Props {
  engine?: AudioEngine;
  lang?: Lang;
  className?: string;
}

/** Settings page for the music and sound-effects channels: volume slider and mute, saved by the engine. */
export function AudioSettingsPage({ engine = getAudio(), lang = detectLang(), className }: Props) {
  const s = useAudioSettings(engine);

  const setChannel = (bus: BusName, patch: Partial<ChannelState>) =>
    engine.update(bus === 'music' ? { music: patch } : { sfx: patch });

  return (
    <section className={cn('flex flex-col gap-4', className)} aria-labelledby="audio-settings-title">
      <h1 id="audio-settings-title" className="m-0 text-xl font-semibold">
        {t('mixer', lang)}
      </h1>
      {ROWS.map(({ bus, key, icon }) => {
        const ch = s[bus];
        const label = t(key, lang);
        const muteLabel = ch.muted ? t('unmute', lang) : t('mute', lang);
        return (
          <div
            key={bus}
            className="flex flex-col gap-2 rounded-apds border border-line bg-panel p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2 font-medium">
                {icon}
                {label}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  aria-pressed={ch.muted}
                  aria-label={`${muteLabel}: ${label}`}
                  title={muteLabel}
                  onClick={() => setChannel(bus, { muted: !ch.muted })}
                >
                  {ch.muted ? (
                    <VolumeX className="size-4" aria-hidden />
                  ) : (
                    <Volume2 className="size-4" aria-hidden />
                  )}
                  {muteLabel}
                </Button>
                <Button
                  type="button"
                  aria-label={`${t('reset', lang)}: ${label}`}
                  title={t('reset', lang)}
                  onClick={() => setChannel(bus, DEFAULT_SETTINGS[bus])}
                >
                  {t('reset', lang)}
                </Button>
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm text-mute">
              <span className="w-16 shrink-0">{t('volume', lang)}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={ch.volume}
                disabled={ch.muted}
                aria-label={`${t('volume', lang)}: ${label}`}
                className="min-w-0 flex-1 accent-acc"
                onChange={(e) => setChannel(bus, { volume: Number(e.target.value) })}
              />
              <span className="w-10 text-right tabular-nums">{Math.round(ch.volume * 100)}</span>
            </label>
          </div>
        );
      })}
    </section>
  );
}
