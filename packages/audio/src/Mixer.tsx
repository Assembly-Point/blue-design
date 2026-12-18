/**
 * Mixer.tsx: the full audio mixer console, with channels, equaliser, music and beat sync
 * This is the detailed sound desk for people who want control: a main channel, the effects, the music and the narrator.
 * Each channel has a volume slider, a mute button and an equaliser with low, mid and high bands, plus presets.
 * The music controls start and stop the generated music, pick its style and tempo, and choose the grid that effects snap to.
 * A live meter is drawn from the engine, and the whole panel can be reset to the defaults in one click.
 * AudioMixer is the exported component, and it takes an engine so tests and demos can pass their own.
 * Keep the visual style on the design tokens from @blue-design/ui, so the mixer follows the skin and the light or dark theme.
 */

import { Button, cn, Slider } from '@blue-design/ui';
import { Activity, Cable, Gauge, Pause, Play, RotateCcw, SlidersVertical } from 'lucide-react';
import { detectLang, type Lang, type MsgKey, t } from './catalog';
import { EqEditor } from './EqEditor';
import type { AudioEngine } from './engine';
import { getAudio, useAudioSettings } from './hooks';
import { Group, Seg, SendPanel, Strip } from './MixerParts';
import { Patch } from './Patch';
import { Spectrogram } from './Spectrogram';
import {
  BPM_MAX,
  BPM_MIN,
  DEFAULT_SETTINGS,
  type MixerChannel,
  MUSIC_STYLES,
  SYNC_GRIDS,
} from './settings';

interface Props {
  engine?: AudioEngine;
  lang?: Lang;
  className?: string;
}

const STYLE_KEY: Record<'chill' | 'ambient' | 'pulse', MsgKey> = {
  chill: 'Audio.Mixer.Chill.Label',
  ambient: 'Audio.Mixer.Ambient.Label',
  pulse: 'Audio.Mixer.Pulse.Label',
};

export function AudioMixer({ engine = getAudio(), lang = detectLang(), className }: Props) {
  const s = useAudioSettings(engine);
  const playing = engine.music.playing;
  // The music player is not React state; the settings snapshot changes whenever the mixer does, so re-read there.
  const style = s.musicStyle;
  const tr = (k: MsgKey) => t(k, lang);

  return (
    <div className={cn('flex w-full flex-col gap-3', className)}>
      <div className="flex flex-wrap items-start gap-3">
        {(['main', 'sfx', 'music', 'narrator'] as MixerChannel[]).map((ch) => (
          <Strip key={ch} engine={engine} channel={ch} lang={lang} />
        ))}
      </div>

      <Group title={tr('Audio.Mixer.Routing.Title')} icon={<Cable className="size-4" />}>
        <Patch engine={engine} lang={lang} />
      </Group>

      <Group
        title={`${tr('Audio.Mixer.Eq.Title')} (${tr('Audio.Mixer.Main.Label')})`}
        icon={<SlidersVertical className="size-4" />}
      >
        <EqEditor
          idPrefix="master-eq"
          bands={s.eq}
          engine={engine}
          lang={lang}
          onChange={(eq) => engine.update({ eq })}
        />
      </Group>

      <div className="grid gap-3 md:grid-cols-2">
        {s.sends.map((send, i) => (
          <SendPanel key={i === 0 ? 'a' : 'b'} engine={engine} lang={lang} index={i} send={send} />
        ))}
      </div>

      <Group title={tr('Audio.Mixer.Spectrogram.Title')} icon={<Activity className="size-4" />}>
        <Spectrogram engine={engine} lang={lang} />
      </Group>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-blue-design-sm border border-line bg-bg p-3">
        <Button
          variant="primary"
          icon={playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          onClick={() => {
            if (playing) engine.music.stop();
            else engine.music.start();
            engine.update({}); // repaint the buttons that read the player
          }}
        >
          {playing ? tr('Audio.Mixer.Stop.Action') : tr('Audio.Mixer.Play.Action')}
        </Button>
        <Seg
          label={tr('Audio.Mixer.Style.Label')}
          value={style}
          options={MUSIC_STYLES.map((id) => ({ id, label: tr(STYLE_KEY[id]) }))}
          onChange={(musicStyle) => engine.update({ musicStyle })}
        />
        <Slider
          className="min-w-44 flex-1"
          icon={<Gauge className="size-4" />}
          label={tr('Audio.Mixer.Tempo.Label')}
          value={s.bpm}
          min={BPM_MIN}
          max={BPM_MAX}
          step={1}
          format={(v) => `${v} bpm`}
          onChange={(bpm) => engine.update({ bpm })}
        />
        <label className="flex cursor-pointer items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            className="accent-acc"
            checked={engine.music.metronome}
            onChange={(e) => {
              engine.music.setMetronome(e.target.checked);
              engine.update({});
            }}
          />
          {tr('Audio.Mixer.Metronome.Label')}
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-blue-design-sm border border-line bg-bg p-3 text-xs">
        <span className="text-mute">{tr('Audio.Mixer.Sync.Label')}</span>
        <Seg
          label={tr('Audio.Mixer.Sync.Label')}
          value={s.sync}
          options={SYNC_GRIDS.map((id) => ({
            id,
            label:
              id === 'off'
                ? tr('Audio.Mixer.Off.Label')
                : id === 'bar'
                  ? tr('Audio.Mixer.Bar.Label')
                  : id,
          }))}
          onChange={(sync) => engine.update({ sync })}
        />
        <span className="text-mute">{tr('Audio.Mixer.Source.Label')}</span>
        <Seg
          label={tr('Audio.Mixer.Source.Label')}
          value={s.sfxSource}
          options={[
            { id: 'synth', label: tr('Audio.Mixer.Synth.Label') },
            { id: 'samples', label: tr('Audio.Mixer.Samples.Label') },
          ]}
          onChange={(sfxSource) => engine.update({ sfxSource })}
        />
        <label className="flex cursor-pointer items-center gap-1.5">
          <input
            type="checkbox"
            className="accent-acc"
            checked={s.duck}
            onChange={(e) => engine.update({ duck: e.target.checked })}
          />
          {tr('Audio.Mixer.Duck.Label')}
        </label>
        <Button
          variant="ghost"
          icon={<RotateCcw className="size-4" />}
          className="ml-auto"
          onClick={() => engine.update(DEFAULT_SETTINGS)}
        >
          {tr('Audio.Mixer.Reset.Action')}
        </Button>
      </div>
    </div>
  );
}
