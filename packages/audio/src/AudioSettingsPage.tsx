/**
 * AudioSettingsPage.tsx: the sound settings page, with one volume control per sound bus
 * This is the screen a person opens to tune sound: music, effects and the narrator, each with its own volume and mute.
 * It reads the live settings through the useAudioSettings hook and writes every change back through the engine, so the audio plays at once.
 * The rows are declared in ROWS, so adding a bus means adding one entry here and one in settings.ts.
 * Labels come from messages.ts in French and English, and the icons come from lucide-react.
 * The full mixer with equaliser and beat sync lives in Mixer.tsx: this page is the simple version for most people.
 */

import { Button, cn, Slider, VolumeIcon } from '@blue-design/ui';
import { Music, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';
import { detectLang, type Lang, type MsgKey, t } from './catalog';
import type { AudioEngine } from './engine';
import { getAudio, useAudioSettings } from './hooks';
import { type BusName, type ChannelState, DEFAULT_SETTINGS } from './settings';

const ROWS: { bus: BusName; key: MsgKey; icon: ReactNode }[] = [
  {
    bus: 'music',
    key: 'Audio.Settings.Music.Label',
    icon: <Music className="size-4" aria-hidden />,
  },
  { bus: 'sfx', key: 'Audio.Settings.Sfx.Label', icon: <Volume2 className="size-4" aria-hidden /> },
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
    <section
      className={cn('flex flex-col gap-4', className)}
      aria-labelledby="audio-settings-title"
    >
      <h1 id="audio-settings-title" className="m-0 text-xl font-semibold">
        {t('Audio.Settings.Title', lang)}
      </h1>
      {ROWS.map(({ bus, key, icon }) => {
        const ch = s[bus];
        const label = t(key, lang);
        const muteLabel = ch.muted
          ? t('Audio.Settings.Unmute.Label', lang)
          : t('Audio.Settings.Mute.Label', lang);
        return (
          <div
            key={bus}
            className="flex flex-col gap-2 rounded-blue-design border border-line bg-panel p-4"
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
                  icon={
                    ch.muted ? (
                      <VolumeX className="size-4" aria-hidden />
                    ) : (
                      <Volume2 className="size-4" aria-hidden />
                    )
                  }
                  onClick={() => setChannel(bus, { muted: !ch.muted })}
                >
                  {muteLabel}
                </Button>
                <Button
                  type="button"
                  disabled={ch.muted}
                  icon={<Play className="size-4" aria-hidden />}
                  aria-label={`${t('Audio.Settings.Preview.Action', lang)}: ${label}`}
                  title={t('Audio.Settings.Preview.Action', lang)}
                  onClick={() => engine.play('click', { bus })}
                >
                  {t('Audio.Settings.Preview.Action', lang)}
                </Button>
                <Button
                  type="button"
                  aria-label={`${t('Audio.Settings.Reset.Action', lang)}: ${label}`}
                  title={t('Audio.Settings.Reset.Action', lang)}
                  icon={<RotateCcw className="size-4" aria-hidden />}
                  onClick={() => setChannel(bus, DEFAULT_SETTINGS[bus])}
                >
                  {t('Audio.Settings.Reset.Action', lang)}
                </Button>
              </div>
            </div>
            <Slider
              icon={<VolumeIcon value={ch.volume} min={0} max={1} muted={ch.muted} />}
              label={t('Audio.Settings.Volume.Label', lang)}
              value={ch.volume}
              min={0}
              max={1}
              step={0.01}
              disabled={ch.muted}
              format={(v) => `${Math.round(v * 100)} %`}
              onChange={(volume) => setChannel(bus, { volume })}
            />
          </div>
        );
      })}
    </section>
  );
}
