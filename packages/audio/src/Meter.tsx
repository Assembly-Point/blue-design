/**
 * Meter.tsx: a level meter with a peak-hold marker, like the meters in Ableton or DaVinci Resolve
 * The bar rises at once and falls slowly, and a thin line stays at the highest point for a moment, then sinks slowly back down.
 * A small readout under the bar shows the held peak in dB; clicking the meter clears it.
 * Everything is painted straight to the DOM every frame, so the meter never re-renders React.
 * The numbers come from engine.level(), which reads the analyser of the channel.
 */

import { useEffect, useRef } from 'react';
import type { AudioEngine } from './engine';
import type { MixerChannel } from './settings';

const HOLD_MS = 1500;
const FALL_PER_SEC = 0.25; // how fast the peak line sinks once the hold is over

const toDb = (v: number) => (v < 0.001 ? Number.NEGATIVE_INFINITY : 20 * Math.log10(v));
const label = (v: number) => {
  const d = toDb(v);
  return Number.isFinite(d) && d > -60 ? `${d.toFixed(1)}` : '-∞';
};

/** The bar, its peak line and the dB readout for one channel. */
export function Meter({
  engine,
  channel,
  title,
}: {
  engine: AudioEngine;
  channel: MixerChannel;
  title: string;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const peakLine = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const reset = useRef<() => void>(() => {});

  useEffect(() => {
    let raf = 0;
    let shown = 0;
    let peak = 0;
    let holdUntil = 0;
    let last = performance.now();
    let lastText = '';
    reset.current = () => {
      peak = 0;
      holdUntil = 0;
    };
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const v = engine.level(channel);
      shown = v > shown ? v : shown * 0.88;
      if (v >= peak) {
        peak = v;
        holdUntil = now + HOLD_MS;
      } else if (now > holdUntil) peak = Math.max(shown, peak - FALL_PER_SEC * dt);
      if (bar.current) bar.current.style.transform = `scaleY(${shown.toFixed(3)})`;
      if (peakLine.current) {
        peakLine.current.style.bottom = `calc(${(peak * 100).toFixed(1)}% - 1px)`;
        peakLine.current.style.opacity = peak > 0.01 ? '1' : '0';
        peakLine.current.dataset.clip = peak > 0.95 ? '1' : '0';
      }
      const text = label(peak);
      if (readout.current && text !== lastText) {
        readout.current.textContent = text;
        lastText = text;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engine, channel]);

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        title={title}
        aria-label={title}
        onClick={() => reset.current()}
        className="relative h-full w-3 cursor-pointer overflow-hidden rounded-full border-0 bg-fg/10 p-0"
      >
        <div
          ref={bar}
          className="absolute inset-x-0 bottom-0 h-full origin-bottom rounded-full bg-gradient-to-t from-ok via-acc to-bad"
          style={{ transform: 'scaleY(0)' }}
        />
        <div
          ref={peakLine}
          className="absolute inset-x-0 h-0.5 bg-fg data-[clip='1']:bg-bad"
          style={{ bottom: 0, opacity: 0 }}
        />
      </button>
      <span ref={readout} className="w-9 text-center text-[10px] text-mute tabular-nums">
        -∞
      </span>
    </div>
  );
}
