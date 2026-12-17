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
  Mic,
  Music,
  Pause,
  Play,
  RotateCcw,
  SlidersVertical,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';
import type { AudioEngine } from './engine';
import { getAudio, useAudioSettings } from './hooks';
import { detectLang, type Lang, type MsgKey, t } from './messages';
import {
  BPM_MAX,
  BPM_MIN,
  DEFAULT_SETTINGS,
  EQ_PRESETS,
  EQ_RANGE,
  type MixerChannel,
  MUSIC_STYLES,
  SYNC_GRIDS,
} from './settings';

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

/** A level meter that paints itself every frame without re-rendering React. */
function Meter({ engine, channel }: { engine: AudioEngine; channel: MixerChannel }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    let shown = 0;
    const loop = () => {
      const v = engine.level(channel);
      shown = v > shown ? v : shown * 0.88; // quick attack, slow release
      if (bar.current) bar.current.style.transform = `scaleY(${shown.toFixed(3)})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine, channel]);
  return (
    <div className="relative h-full w-2 overflow-hidden rounded-full bg-fg/10" aria-hidden>
      <div
        ref={bar}
        className="absolute inset-x-0 bottom-0 h-full origin-bottom rounded-full bg-gradient-to-t from-ok via-acc to-bad"
        style={{ transform: 'scaleY(0)' }}
      />
    </div>
  );
}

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
    <div className="flex w-20 flex-col items-center gap-2 rounded-apds-sm border border-line bg-bg p-2">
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
        <Meter engine={engine} channel={channel} />
      </div>
      <span className="text-xs text-mute tabular-nums">{Math.round(c.volume * 100)}%</span>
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
        <Group title={tr('eq')} icon={<SlidersVertical className="size-4" />}>
          <div className="flex gap-3">
            {(['low', 'mid', 'high'] as const).map((band) => (
              <Slider
                key={band}
                vert
                label={tr(band)}
                value={s.eq[band]}
                min={-EQ_RANGE}
                max={EQ_RANGE}
                step={0.5}
                unit=" dB"
                onChange={(v) => engine.update({ eq: { [band]: v } })}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            {Object.entries(EQ_PRESETS).map(([name, eq]) => (
              <button
                key={name}
                type="button"
                onClick={() => engine.update({ eq })}
                className="cursor-pointer rounded-apds-sm border border-line bg-bg px-2 py-0.5 text-xs hover:border-acc hover:text-acc"
              >
                {name}
              </button>
            ))}
          </div>
        </Group>
        <Group title={tr('reverb')} icon={<AudioLines className="size-4" />}>
          <Slider
            label={tr('mix')}
            value={Math.round(s.reverb.mix * 100)}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => engine.update({ reverb: { mix: v / 100 } })}
          />
          <Slider
            label={tr('room')}
            value={Math.round(s.reverb.size * 100)}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={(v) => engine.update({ reverb: { size: v / 100 } })}
          />
        </Group>
      </div>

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
