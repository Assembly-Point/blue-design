/**
 * Mixer.tsx: the full audio mixer console, with channels, equaliser, music and beat sync
 * This is the detailed sound desk for people who want control: a main channel, the effects, the music and the narrator.
 * Each channel has a volume slider, a mute button and an equaliser with low, mid and high bands, plus presets.
 * The music controls start and stop the generated music, pick its style and tempo, and choose the grid that effects snap to.
 * A live meter is drawn from the engine, and the whole panel can be reset to the defaults in one click.
 * AudioMixer is the exported component, and it takes an engine so tests and demos can pass their own.
 * Keep the visual style on the design tokens from @apds/ui, so the mixer follows the skin and the light or dark theme.
 */

import { Button, cn } from '@apds/ui';
import {
  Activity,
  AudioLines,
  ArrowRightToLine,
  Mic,
  Music,
  Pause,
  Play,
  RotateCcw,
  SlidersVertical,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { EqEditor } from './EqEditor';
import type { AudioEngine } from './engine';
import { getAudio, useAudioSettings } from './hooks';
import { detectLang, type Lang, type MsgKey, t } from './messages';
import { Meter } from './Meter';
import {
  BPM_MAX,
  BPM_MIN,
  DEFAULT_SETTINGS,
  type MixerChannel,
  MUSIC_STYLES,
  SEND_EFFECTS,
  type SendState,
  SYNC_GRIDS,
} from './settings';
import { Spectrogram } from './Spectrogram';

interface Props {
  engine?: AudioEngine;
  lang?: Lang;
  className?: string;
}

const ICONS: Record<MixerChannel, ReactNode> = {
  main: <Volume2 className="size-4" />,
  sfx: <Activity className="size-4" />,
  music: <Music className="size-4" />,
  narrator: <Mic className="size-4" />,
};

const vertical = { writingMode: 'vertical-lr', direction: 'rtl' } as const;

function Strip({
  engine,
  channel,
  lang,
}: {
  engine: AudioEngine;
  channel: MixerChannel;
  lang: Lang;
}) {
  const s = useAudioSettings(engine);
  const c = s[channel];
  const label = t(channel, lang);
  return (
    <div className="flex w-24 flex-col items-center gap-2 rounded-apds-sm border border-line bg-bg p-2">
      <span className="flex items-center gap-1 text-xs font-medium">
        {ICONS[channel]}
        {label}
      </span>
      <div className="flex h-36 items-stretch gap-2">
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={c.volume}
          style={vertical}
          className="h-full w-5 cursor-pointer accent-acc"
          aria-label={`${label}: ${t('volume', lang)}`}
          onChange={(e) => engine.update({ [channel]: { volume: Number(e.target.value) } })}
        />
        <Meter engine={engine} channel={channel} title={t('peakReset', lang)} />
      </div>
      <span className="text-xs text-mute tabular-nums">{Math.round(c.volume * 100)}%</span>
      {channel !== 'main' && (
        <>
          <button
            type="button"
            aria-pressed={c.toMain}
            title={t('routeMain', lang)}
            onClick={() => engine.update({ [channel]: { toMain: !c.toMain } })}
            className={cn(
              'flex w-full cursor-pointer items-center justify-center gap-1 rounded-apds-sm border px-1 py-0.5 text-[11px] transition-colors',
              c.toMain
                ? 'border-acc bg-acc-solid text-acc-fg'
                : 'border-line bg-bg text-mute hover:text-fg',
            )}
          >
            <ArrowRightToLine className="size-3" />
            {t('main', lang)}
          </button>
          {([0, 1] as const).map((i) => (
            <label key={i} className="flex w-full flex-col text-[10px] text-mute">
              <span className="flex justify-between">
                <span>
                  {t('send', lang)} {i ? 'B' : 'A'}
                </span>
                <span className="tabular-nums">{Math.round(c.send[i] * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={c.send[i]}
                className="w-full cursor-pointer accent-acc"
                aria-label={`${label}: ${t('send', lang)} ${i ? 'B' : 'A'}`}
                onChange={(e) => {
                  const send: [number, number] = [c.send[0], c.send[1]];
                  send[i] = Number(e.target.value);
                  engine.update({ [channel]: { send } });
                }}
              />
            </label>
          ))}
        </>
      )}
      <Button
        variant={c.muted ? 'danger' : 'ghost'}
        icon={c.muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
        aria-label={`${label}: ${t(c.muted ? 'unmute' : 'mute', lang)}`}
        aria-pressed={c.muted}
        data-sfx="toggleOn"
        onClick={() => engine.update({ [channel]: { muted: !c.muted } })}
      />
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  vert,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  vert?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <label className={cn('flex items-center gap-2 text-xs', vert && 'flex-col')}>
      <span className="w-14 text-mute">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={vert ? vertical : undefined}
        className={cn('cursor-pointer accent-acc', vert ? 'h-24 w-5' : 'w-32')}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="w-14 tabular-nums">
        {value}
        {unit}
      </span>
    </label>
  );
}

function Seg<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <fieldset className="m-0 inline-flex overflow-hidden rounded-apds-sm border border-line p-0">
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'cursor-pointer border-0 px-2.5 py-1 text-xs transition-colors',
            value === o.id ? 'bg-acc-solid text-acc-fg' : 'bg-bg text-fg hover:bg-fg/10',
          )}
        >
          {o.label}
        </button>
      ))}
    </fieldset>
  );
}

function SendPanel({
  engine,
  lang,
  index,
  send,
}: {
  engine: AudioEngine;
  lang: Lang;
  index: number;
  send: SendState;
}) {
  const name = index ? 'B' : 'A';
  const set = (patch: Partial<SendState>) => {
    const sends = engine.getSettings().sends.map((x, k) => (k === index ? { ...x, ...patch } : x));
    engine.update({ sends });
  };
  return (
    <Group
      title={`${t('send', lang)} ${name}: ${t(send.effect, lang)}`}
      icon={<AudioLines className="size-4" />}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Seg
          label={t('effect', lang)}
          value={send.effect}
          options={SEND_EFFECTS.map((id) => ({ id, label: t(id, lang) }))}
          onChange={(effect) => set({ effect })}
        />
        <Slider
          label={t(send.effect === 'reverb' ? 'room' : 'time', lang)}
          value={Math.round(send.size * 100)}
          min={0}
          max={100}
          step={1}
          unit="%"
          onChange={(v) => set({ size: v / 100 })}
        />
        <Slider
          label={t('returnLevel', lang)}
          value={Math.round(send.level * 100)}
          min={0}
          max={100}
          step={1}
          unit="%"
          onChange={(v) => set({ level: v / 100 })}
        />
      </div>
      <EqEditor
        idPrefix={`send-${name}`}
        bands={send.eq}
        lang={lang}
        height={150}
        onChange={(eq) => set({ eq })}
      />
    </Group>
  );
}

function Group({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 rounded-apds-sm border border-line bg-bg p-3">
      <h3 className="m-0 flex items-center gap-1.5 text-sm font-semibold">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

/** The full mixer: Main, SFX, Music and Narrator faders with meters, EQ, reverb, tempo and rhythm sync. */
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

      <Group title={`${tr('eq')} (${tr('main')})`} icon={<SlidersVertical className="size-4" />}>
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

      <Group title={tr('spectrogram')} icon={<Activity className="size-4" />}>
        <Spectrogram engine={engine} lang={lang} />
      </Group>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-apds-sm border border-line bg-bg p-3">
        <Button
          variant="primary"
          icon={playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          onClick={() => {
            if (playing) engine.music.stop();
            else engine.music.start();
            engine.update({}); // repaint the buttons that read the player
          }}
        >
          {playing ? tr('stop') : tr('play')}
        </Button>
        <Seg
          label={tr('style')}
          value={style}
          options={MUSIC_STYLES.map((id) => ({ id, label: tr(id) }))}
          onChange={(musicStyle) => engine.update({ musicStyle })}
        />
        <Slider
          label={tr('tempo')}
          value={s.bpm}
          min={BPM_MIN}
          max={BPM_MAX}
          step={1}
          unit=" bpm"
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
          {tr('metronome')}
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-apds-sm border border-line bg-bg p-3 text-xs">
        <span className="text-mute">{tr('sync')}</span>
        <Seg
          label={tr('sync')}
          value={s.sync}
          options={SYNC_GRIDS.map((id) => ({
            id,
            label: id === 'off' ? tr('off') : id === 'bar' ? tr('bar') : id,
          }))}
          onChange={(sync) => engine.update({ sync })}
        />
        <span className="text-mute">{tr('source')}</span>
        <Seg
          label={tr('source')}
          value={s.sfxSource}
          options={[
            { id: 'synth', label: tr('synth') },
            { id: 'samples', label: tr('samples') },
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
          {tr('duck')}
        </label>
        <Button
          variant="ghost"
          icon={<RotateCcw className="size-4" />}
          className="ml-auto"
          onClick={() => engine.update(DEFAULT_SETTINGS)}
        >
          {tr('reset')}
        </Button>
      </div>
    </div>
  );
}
