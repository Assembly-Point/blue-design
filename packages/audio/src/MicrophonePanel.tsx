/**
 * MicrophonePanel.tsx: the microphone as an input source, with loopback and reverb to the master
 *
 * Problem: a user should see that the mic works, hear themselves if they choose to, and shape that sound
 * (level, reverb, room) before it joins the rest of the mix.
 * What it does: start and stop, pick the input, a live level meter and waveform (shown even with the monitor off,
 * so the mic is also a plain input source), a loopback switch, and level, reverb and room sliders. The loopback
 * goes through the master EQ, main fader and compressor, so the main meter in the mixer moves with it.
 * Gotcha: the loopback starts off and the panel says to use headphones: a live mic on speakers howls.
 * Painting is straight to the canvas every frame, never through React state.
 */

import type { MediaDevice } from '@blue-design/core/media';
import { Button, Slider, Switch, VolumeIcon } from '@blue-design/ui';
import { Headphones, Mic, MicOff, Warehouse, Waves } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { detectLang, type Lang, type MsgKey, t } from './catalog';
import type { AudioEngine } from './engine';
import { getAudio } from './hooks';
import { percent } from './MixerParts';
import { getMic, MicInput, type MicSnapshot } from './mic';

export function useMic(engine: AudioEngine = getAudio()): [MicInput, MicSnapshot] {
  const mic = getMic(engine);
  return [mic, useSyncExternalStore(mic.subscribe, mic.getSnapshot, mic.getSnapshot)];
}

const W = 480;
const H = 72;

/** The input level bar and the waveform, painted every frame. */
function Scope({ mic, live }: { mic: MicInput; live: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const g = cv?.getContext('2d');
    if (!cv || !g) return;
    const cs = getComputedStyle(cv);
    const stroke = cs.getPropertyValue('--ap-accent').trim() || cs.color;
    const data = new Float32Array(1024);
    let raf = 0;
    let shown = 0;
    const loop = () => {
      g.clearRect(0, 0, W, H);
      g.strokeStyle = stroke;
      g.lineWidth = 2;
      g.beginPath();
      const on = live && mic.wave(data);
      for (let x = 0; x < W; x++) {
        const v = on ? (data[Math.floor((x / W) * data.length)] ?? 0) : 0;
        const y = H / 2 - v * (H / 2 - 2);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      const p = live ? mic.peak() : 0;
      shown = p > shown ? p : shown * 0.9;
      if (bar.current) bar.current.style.transform = `scaleX(${shown.toFixed(3)})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [mic, live]);

  return (
    <div className="flex flex-col gap-2">
      <div className="h-2.5 overflow-hidden rounded-full bg-fg/10">
        <div
          ref={bar}
          className="h-full w-full origin-left rounded-full bg-acc"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        aria-hidden
        className="h-[72px] w-full rounded-blue-design-sm border border-line bg-bg"
      />
    </div>
  );
}

export function MicrophonePanel({
  engine = getAudio(),
  lang = detectLang(),
}: {
  engine?: AudioEngine;
  lang?: Lang;
}) {
  const [mic, s] = useMic(engine);
  const tr = (k: MsgKey) => t(k, lang);
  const [devices, setDevices] = useState<MediaDevice[]>([]);
  const live = s.state === 'live';

  useEffect(() => {
    if (!live || typeof navigator === 'undefined') return;
    let on = true;
    const load = () =>
      void mic.devices().then((d) => {
        if (on) setDevices(d);
      });
    load();
    navigator.mediaDevices.addEventListener?.('devicechange', load);
    return () => {
      on = false;
      navigator.mediaDevices.removeEventListener?.('devicechange', load);
    };
  }, [live, mic]);

  if (!MicInput.supported()) {
    return <p className="m-0 text-sm text-mute">{tr('Audio.Mic.Unsupported.Empty')}</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={live ? 'secondary' : 'primary'}
          icon={live ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          loading={s.state === 'starting'}
          onClick={() => (live ? mic.stop() : void mic.start())}
        >
          {live ? tr('Audio.Mic.Stop.Action') : tr('Audio.Mic.Start.Action')}
        </Button>
        <select
          aria-label={tr('Audio.Mic.Input.Label')}
          value={s.deviceId}
          disabled={!live}
          onChange={(e) => void mic.start(e.target.value)}
          className="min-w-0 max-w-full flex-1 rounded-blue-design-sm border border-line bg-panel px-2 py-1.5 text-sm"
        >
          {!devices.length && <option value={s.deviceId}>{tr('Audio.Mic.Default.Label')}</option>}
          {devices.map((d) => (
            <option key={d.deviceId} value={d.deviceId}>
              {d.label}
            </option>
          ))}
        </select>
      </div>
      {s.state === 'error' && (
        <p role="alert" className="m-0 text-sm text-bad">
          {s.error}
        </p>
      )}

      <Scope mic={mic} live={live} />

      <div className="flex flex-col gap-3 rounded-blue-design-sm border border-line p-3">
        <div className="flex items-center gap-3">
          <Headphones className="size-4 shrink-0 text-mute" aria-hidden />
          <span className="flex-1 text-sm">{tr('Audio.Mic.Loopback.Label')}</span>
          <Switch
            checked={s.monitor}
            onChange={(on) => mic.setMonitor(on)}
            label={tr('Audio.Mic.Loopback.Label')}
          />
        </div>
        {s.monitor && <p className="m-0 text-xs text-mute">{tr('Audio.Mic.Headphones.Hint')}</p>}
        <Slider
          icon={<VolumeIcon value={Math.round(s.level * 100)} max={200} />}
          label={tr('Audio.Mic.Level.Label')}
          value={Math.round(s.level * 100)}
          min={0}
          max={200}
          step={1}
          format={percent}
          onChange={(v) => mic.setLevel(v / 100)}
        />
        <Slider
          icon={<Waves className="size-4" />}
          label={tr('Audio.Mixer.Reverb.Label')}
          value={Math.round(s.reverb * 100)}
          min={0}
          max={100}
          step={1}
          format={percent}
          onChange={(v) => mic.setReverb(v / 100)}
        />
        <Slider
          icon={<Warehouse className="size-4" />}
          label={tr('Audio.Mixer.Room.Label')}
          value={Math.round(s.room * 100)}
          min={0}
          max={100}
          step={1}
          format={percent}
          onChange={(v) => mic.setRoom(v / 100)}
        />
      </div>
    </div>
  );
}
