/**
 * Spectrogram.tsx: a scrolling picture of the main output, pitch up the side and time across
 * Each animation frame adds one column on the right and everything else slides left, so you can see notes, clicks and the effect of the EQ.
 * The frequency axis is logarithmic (20 Hz to 20 kHz) so each octave has the same height, as on the piano roll in pitch-perfect.
 * Brightness is the level in dB, mapped through a dark-to-bright colour ramp; silence stays dark.
 * The data comes from engine.frequencyData(), the analyser on the main output after the compressor.
 */

import { useEffect, useRef } from 'react';
import { type Lang, t } from './catalog';
import type { AudioEngine } from './engine';
import { freqToPos, posToFreq } from './eqmath';

const W = 720;
const H = 200;
const FLOOR = -95;
const CEIL = -15;
const LABELS = [100, 1000, 10000];

/** 256-colour ramp: black, deep purple, red, orange, pale yellow. */
const RAMP = (() => {
  const stops: [number, number, number][] = [
    [0, 0, 8],
    [40, 11, 84],
    [120, 28, 109],
    [187, 55, 84],
    [237, 105, 37],
    [251, 181, 26],
    [252, 255, 164],
  ];
  return Array.from({ length: 256 }, (_, i) => {
    const p = (i / 255) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(p));
    const f = p - k;
    const a = stops[k] as number[];
    const b = stops[k + 1] as number[];
    return `rgb(${[0, 1, 2].map((c) => Math.round((a[c] as number) + ((b[c] as number) - (a[c] as number)) * f)).join(',')})`;
  });
})();

export function Spectrogram({ engine, lang }: { engine: AudioEngine; lang: Lang }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    ctx.fillStyle = RAMP[0] as string;
    ctx.fillRect(0, 0, W, H);
    const data = new Float32Array(engine.frequencyBins);
    let raf = 0;
    const loop = () => {
      const rate = engine.frequencyData(data);
      ctx.drawImage(cv, 1, 0, W - 1, H, 0, 0, W - 1, H);
      for (let row = 0; row < H; row++) {
        let level = 0;
        if (rate) {
          // Row 0 is the top (20 kHz). Take the loudest bin the row covers so thin lines survive.
          const f0 = posToFreq(1 - (row + 1) / H);
          const f1 = posToFreq(1 - row / H);
          const b0 = Math.floor((f0 / (rate / 2)) * data.length);
          const b1 = Math.max(
            b0,
            Math.min(data.length - 1, Math.ceil((f1 / (rate / 2)) * data.length)),
          );
          let m = FLOOR;
          for (let b = b0; b <= b1; b++) if ((data[b] as number) > m) m = data[b] as number;
          level = Math.min(1, Math.max(0, (m - FLOOR) / (CEIL - FLOOR)));
        }
        ctx.fillStyle = RAMP[Math.round(level * 255)] as string;
        ctx.fillRect(W - 1, row, 1, 1);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine]);

  return (
    <div className="relative overflow-hidden rounded-blue-design-sm border border-line bg-black">
      <canvas
        ref={canvas}
        width={W}
        height={H}
        role="img"
        aria-label={t('Audio.Mixer.Spectrogram.Title', lang)}
        className="block h-44 w-full"
      />
      {LABELS.map((f) => (
        <span
          key={f}
          className="pointer-events-none absolute left-1 -translate-y-1/2 text-[10px] text-white/70 tabular-nums"
          style={{ top: `${(1 - freqToPos(f)) * 100}%` }}
        >
          {f >= 1000 ? `${f / 1000}k` : f}
        </span>
      ))}
    </div>
  );
}
