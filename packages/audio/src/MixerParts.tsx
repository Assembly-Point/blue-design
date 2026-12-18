import { Button, cn } from '@blue-design/ui';
import { Activity, ArrowRightToLine, AudioLines, Mic, Music, Volume2, VolumeX } from 'lucide-react';
import type { ReactNode } from 'react';
import { type Lang, type MsgKey, t } from './catalog';
import { EqEditor } from './EqEditor';
import type { AudioEngine } from './engine';
import { useAudioSettings } from './hooks';
import { Meter } from './Meter';
import { type MixerChannel, SEND_EFFECTS, type SendState } from './settings';

export const ICONS: Record<MixerChannel, ReactNode> = {
  main: <Volume2 className="size-4" />,
  sfx: <Activity className="size-4" />,
  music: <Music className="size-4" />,
  narrator: <Mic className="size-4" />,
};

export const CHANNEL_KEY: Record<MixerChannel, MsgKey> = {
  main: 'Audio.Mixer.Main.Label',
  sfx: 'Audio.Mixer.Sfx.Label',
  music: 'Audio.Mixer.Music.Label',
  narrator: 'Audio.Mixer.Narrator.Label',
};

export const EFFECT_KEY: Record<'reverb' | 'echo', MsgKey> = {
  reverb: 'Audio.Mixer.Reverb.Label',
  echo: 'Audio.Mixer.Echo.Label',
};

export const vertical = { writingMode: 'vertical-lr', direction: 'rtl' } as const;

/** Every strip spans the same 7 rows of the mixer grid (name, fader, level, route, send A, send B, mute), so a strip with fewer controls keeps its empty cells and the mute buttons line up. */
export function Strip({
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
  const label = t(CHANNEL_KEY[channel], lang);
  return (
    <div className="row-span-7 grid w-24 grid-cols-1 grid-rows-subgrid justify-items-center gap-y-2 rounded-blue-design-sm border border-line bg-bg p-2">
      <span className="row-start-1 flex items-center gap-1 text-xs font-medium">
        {ICONS[channel]}
        {label}
      </span>
      <div className="row-start-2 flex h-36 items-stretch gap-2">
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={c.volume}
          style={vertical}
          className="h-full w-5 cursor-pointer accent-acc"
          aria-label={`${label}: ${t('Audio.Mixer.Volume.Label', lang)}`}
          onChange={(e) => engine.update({ [channel]: { volume: Number(e.target.value) } })}
        />
        <Meter engine={engine} channel={channel} title={t('Audio.Mixer.PeakReset.Tooltip', lang)} />
      </div>
      <span className="row-start-3 text-xs text-mute tabular-nums">
        {Math.round(c.volume * 100)}%
      </span>
      {channel !== 'main' && (
        <>
          <button
            type="button"
            aria-pressed={c.toMain}
            title={t('Audio.Mixer.RouteMain.Tooltip', lang)}
            onClick={() => engine.update({ [channel]: { toMain: !c.toMain } })}
            className={cn(
              'row-start-4 flex w-full cursor-pointer items-center justify-center gap-1 rounded-blue-design-sm border px-1 py-0.5 text-[11px] transition-colors',
              c.toMain
                ? 'border-acc bg-acc-solid text-acc-fg'
                : 'border-line bg-bg text-mute hover:text-fg',
            )}
          >
            <ArrowRightToLine className="size-3" />
            {t('Audio.Mixer.Main.Label', lang)}
          </button>
          {([0, 1] as const).map((i) => (
            <label
              key={i}
              className={cn(
                'flex w-full flex-col text-[10px] text-mute',
                i ? 'row-start-6' : 'row-start-5',
              )}
            >
              <span className="flex justify-between">
                <span>
                  {t('Audio.Mixer.Send.Label', lang)} {i ? 'B' : 'A'}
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
                aria-label={`${label}: ${t('Audio.Mixer.Send.Label', lang)} ${i ? 'B' : 'A'}`}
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
        aria-label={`${label}: ${t(c.muted ? 'Audio.Mixer.Unmute.Label' : 'Audio.Mixer.Mute.Label', lang)}`}
        aria-pressed={c.muted}
        data-sfx="toggleOn"
        className="row-start-7"
        onClick={() => engine.update({ [channel]: { muted: !c.muted } })}
      />
    </div>
  );
}

export function Slider({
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

export function Seg<T extends string>({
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
    <fieldset className="m-0 inline-flex overflow-hidden rounded-blue-design-sm border border-line p-0">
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

export function SendPanel({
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
      title={`${t('Audio.Mixer.Send.Label', lang)} ${name}: ${t(EFFECT_KEY[send.effect], lang)}`}
      icon={<AudioLines className="size-4" />}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Seg
          label={t('Audio.Mixer.Effect.Label', lang)}
          value={send.effect}
          options={SEND_EFFECTS.map((id) => ({ id, label: t(EFFECT_KEY[id], lang) }))}
          onChange={(effect) => set({ effect })}
        />
        <Slider
          label={t(
            send.effect === 'reverb' ? 'Audio.Mixer.Room.Label' : 'Audio.Mixer.Time.Label',
            lang,
          )}
          value={Math.round(send.size * 100)}
          min={0}
          max={100}
          step={1}
          unit="%"
          onChange={(v) => set({ size: v / 100 })}
        />
        <Slider
          label={t('Audio.Mixer.ReturnLevel.Label', lang)}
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

export function Group({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2 rounded-blue-design-sm border border-line bg-bg p-3">
      <h3 className="m-0 flex items-center gap-1.5 text-sm font-semibold">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}

/** The full mixer: Main, SFX, Music and Narrator faders with meters, EQ, reverb, tempo and rhythm sync. */
