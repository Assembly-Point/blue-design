/**
 * ListeningOrb.tsx: a glowing pearl orb that breathes with the user's voice.
 *
 * Where it lives: packages/ui, used by the voice features (chat, audio) of the apps to show
 * "I am listening" at a glance, next to an input or in the middle of a screen.
 *
 * What it gives you: ListeningOrb, which glows when active is true and rests dim when it is
 * false. It follows the loudness returned by getLevel (0 to 1), read every frame with
 * requestAnimationFrame, so the page does not re-render on each sound. Without getLevel it
 * breathes on its own. useMicLevel(active) is the hook that reads the microphone for you.
 *
 * Worth knowing: pass a stable getter (a ref's getter), never a value, or the orb will not
 * follow the voice. The label is announced to screen readers.
 */
import { useEffect, useRef, useState } from 'react';
import { cn } from './cn';

export interface ListeningOrbProps {
  /** On: the orb glows and follows `level`. Off: it rests, dim. */
  active: boolean;
  /** Voice loudness from 0 to 1, read every frame (pass a ref's getter so the page does not re-render). */
  getLevel?: () => number;
  /** Diameter in px. */
  size?: number;
  className?: string;
  label?: string;
}

/** A pearl orb that breathes with your voice. Without `getLevel` it breathes on its own. */
export function ListeningOrb({
  active,
  getLevel,
  size = 112,
  className,
  label = 'Listening',
}: ListeningOrbProps) {
  const ref = useRef<HTMLDivElement>(null);
  const read = useRef(getLevel);
  read.current = getLevel;

  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--lvl', '0.4');
      return;
    }
    let raf = 0;
    let smooth = 0;
    const tick = (t: number) => {
      const raw = read.current
        ? read.current()
        : 0.35 + 0.3 * Math.sin(t / 420) * Math.sin(t / 1300);
      // Fast attack, slow release: it swells with a word and settles like a breath.
      smooth += (raw - smooth) * (raw > smooth ? 0.35 : 0.08);
      el.style.setProperty('--lvl', smooth.toFixed(3));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.style.setProperty('--lvl', '0');
    };
  }, [active]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={active ? label : `${label} off`}
      className={cn('blue-design-orb', className)}
      data-on={active}
      style={{ width: size, height: size }}
    >
      <i className="blue-design-orb-core" />
    </div>
  );
}

/**
 * Microphone loudness (0 to 1) while `active`. Returns a getter for ListeningOrb and an error
 * ("denied" or "unsupported") so the page can say so instead of faking it. The audio never leaves the page.
 */
export function useMicLevel(active: boolean) {
  const level = useRef(0);
  const [error, setError] = useState<'denied' | 'unsupported' | null>(null);

  useEffect(() => {
    if (!active) return;
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('unsupported');
      return;
    }
    let stop = false;
    let raf = 0;
    let stream: MediaStream | undefined;
    let ctx: AudioContext | undefined;
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((s) => {
        if (stop) {
          for (const t of s.getTracks()) t.stop();
          return;
        }
        stream = s;
        ctx = new AudioContext();
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        ctx.createMediaStreamSource(s).connect(analyser);
        const data = new Uint8Array(analyser.fftSize);
        const loop = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) sum += ((v - 128) / 128) ** 2;
          level.current = Math.min(1, Math.sqrt(sum / data.length) * 4);
          raf = requestAnimationFrame(loop);
        };
        loop();
      })
      .catch(() => setError('denied'));
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
      level.current = 0;
      if (stream) for (const t of stream.getTracks()) t.stop();
      void ctx?.close();
    };
  }, [active]);

  return { getLevel: () => level.current, error };
}
