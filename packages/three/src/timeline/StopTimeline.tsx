/**
 * StopTimeline.tsx: a value timeline with named stops: reverse, play, speed, slider, bold readout, stop buttons.
 *
 * Where it lives: packages/three/src/timeline. It sits under a 3D view that animates one number, such as the
 * fold angle of a pop-up card (Folding: closed 0, open 90, flat 180). Any app with named stops can reuse it.
 * What it does: the value is controlled (value + onChange). Play and Reverse glide from the current value to the
 * next stop in that direction at 50 units a second times the chosen speed (Folding's rule), a second press on
 * the running direction pauses, and any new action (slider drag, stop button, other direction) cancels the
 * glide that is running. A stop button glides to its stop. With reduced motion every glide jumps instead.
 * Gotcha: the glide is driven by requestAnimationFrame and reads the latest value through a ref, so the parent
 * can also change the value (undo, a slider) while it runs without the two fighting.
 */
import { Button, cn, useReducedMotion } from '@blue-design/ui';
import { Pause, Play, Rewind } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { useTimelineT } from './messages';
import {
  activeStop,
  advance,
  formatReadout,
  planGlide,
  SPEEDS,
  snapValue,
  type TimelineStop,
} from './timeline-model';

export interface TimelineStopButton extends TimelineStop {
  /** The visible name of the stop, already translated. */
  label: string;
  icon: ReactNode;
}

export interface StopTimelineProps {
  value: number;
  onChange: (value: number) => void;
  stops: TimelineStopButton[];
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the number in the readout, for example ° . */
  unit?: string;
  /** Accessible name of the slider, already translated (for example "Fold angle"). */
  sliderLabel: string;
  /** Short state word shown beside the readout, already translated. Optional. */
  stateLabel?: string;
  className?: string;
}

type Dir = 1 | -1;

export function StopTimeline({
  value,
  onChange,
  stops,
  min = 0,
  max = 180,
  step = 0.5,
  unit = '°',
  sliderLabel,
  stateLabel,
  className,
}: StopTimelineProps) {
  const t = useTimelineT();
  const reduced = useReducedMotion();
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState<Dir | 0>(0);
  const raf = useRef(0);
  const live = useRef(value);
  live.current = value;
  const speedRef = useRef(speed);
  speedRef.current = speed;

  /** Cancels the running glide. Every action calls it first, so only the newest action moves the value. */
  const cancel = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    setPlaying(0);
  }, []);
  useEffect(() => cancel, [cancel]);

  const glide = useCallback(
    (to: number, dir: Dir | 0) => {
      cancel();
      if (reduced) {
        onChange(snapValue(to, min, max, step));
        return;
      }
      setPlaying(dir);
      let last = performance.now();
      const tick = (now: number) => {
        // Clamp the frame time so a background tab does not jump the value on return.
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const out = advance(live.current, to, speedRef.current, dt);
        live.current = out.value;
        onChange(out.value);
        if (out.done) {
          raf.current = 0;
          setPlaying(0);
        } else raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [cancel, onChange, reduced, min, max, step],
  );

  const transport = (dir: Dir) => {
    if (playing === dir) {
      cancel();
      return;
    }
    const plan = planGlide(stops, live.current, dir);
    if (!plan) return;
    if (plan.from !== live.current) {
      live.current = plan.from;
      onChange(plan.from);
    }
    glide(plan.to, dir);
  };

  const sitting = activeStop(stops, value);
  return (
    <div
      role="group"
      aria-label={t('Three.Timeline.Group.Label')}
      className={cn(
        '@container flex flex-wrap items-center gap-x-3 gap-y-2 rounded-blue-design border border-line bg-panel px-3 py-2',
        className,
      )}
    >
      <div className="flex items-center gap-1">
        <Button
          variant={playing === -1 ? 'primary' : 'ghost'}
          icon={<Rewind size={16} />}
          aria-label={t('Three.Timeline.Reverse.Label')}
          aria-pressed={playing === -1}
          onClick={() => transport(-1)}
        />
        <Button
          variant={playing === 1 ? 'primary' : 'ghost'}
          icon={playing === 1 ? <Pause size={16} /> : <Play size={16} />}
          aria-label={
            playing === 1 ? t('Three.Timeline.Pause.Label') : t('Three.Timeline.Play.Label')
          }
          aria-pressed={playing === 1}
          onClick={() => transport(1)}
        />
        <select
          aria-label={t('Three.Timeline.Speed.Label')}
          value={speed}
          onChange={(e) => setSpeed(Number(e.currentTarget.value))}
          className="h-9 rounded-blue-design-sm border border-line bg-bg px-1.5 text-sm text-fg"
        >
          {SPEEDS.map((s) => (
            <option key={s} value={s}>
              {`${s}×`}
            </option>
          ))}
        </select>
      </div>

      <input
        type="range"
        aria-label={sliderLabel}
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={formatReadout(value, unit)}
        onChange={(e) => {
          // Dragging the slider takes over from any glide.
          cancel();
          onChange(Number(e.currentTarget.value));
        }}
        className="h-6 min-w-32 flex-1 cursor-pointer accent-acc"
      />

      <div className="flex min-w-16 items-baseline gap-2 whitespace-nowrap tabular-nums">
        <b className="text-fg">{formatReadout(value, unit)}</b>
        {stateLabel && <span className="text-mute text-xs">{stateLabel}</span>}
      </div>

      <div
        role="group"
        aria-label={t('Three.Timeline.Stops.Label')}
        className="flex flex-wrap gap-1"
      >
        {stops.map((s) => (
          <Button
            key={s.id}
            variant={sitting?.id === s.id ? 'primary' : 'secondary'}
            icon={s.icon}
            aria-pressed={sitting?.id === s.id}
            onClick={() => glide(s.value, 0)}
          >
            {s.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
