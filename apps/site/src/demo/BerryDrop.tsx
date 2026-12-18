import { getAudio, useAudioEvent } from '@blue-design/audio';
import { Button } from '@blue-design/ui';
import { CirclePlus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useFieldT } from './catalog.field';

// Berries falling into the crate. Each bounce plays a note of a major pentatonic scale, so any
// berries landing together still sound friendly. Ripeness shows in the colour: green, red, then blue.

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
/** Hue, saturation and lightness of a berry from green to red to deep blue. */
const RIPENESS: [number, number, number][] = [
  [228, 52, 42],
  [232, 48, 36],
  [222, 55, 46],
  [236, 44, 38],
  [350, 62, 50],
  [96, 42, 48],
  [226, 50, 40],
  [240, 40, 34],
];

interface Berry {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  look: [number, number, number];
  semi: number;
  flash: number;
}

export function BerryDrop() {
  const audio = getAudio();
  const t = useFieldT();
  const canvas = useRef<HTMLCanvasElement>(null);
  const berries = useRef<Berry[]>([]);
  const [count, setCount] = useState(5);
  const [beat, setBeat] = useState(-1);

  useAudioEvent(
    'beat',
    useCallback((d: unknown) => setBeat((d as { beatInBar: number }).beatInBar), []),
  );

  const spawn = useCallback((i: number, w: number): Berry => {
    const r = 11 + (i % 3) * 3;
    return {
      x: r + Math.random() * Math.max(1, w - 2 * r),
      y: 20 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 260,
      vy: 0,
      r,
      look: RIPENESS[i % RIPENESS.length] as [number, number, number],
      semi: SCALE[i % SCALE.length] as number,
      flash: 0,
    };
  }, []);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx2 = cv.getContext('2d');
    if (!ctx2) return;
    let w = 0;
    let h = 0;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    while (berries.current.length < count) berries.current.push(spawn(berries.current.length, w));
    berries.current.length = count;

    const G = 1500;
    let last = performance.now();
    let raf = 0;
    const bounce = (b: Berry, speed: number, wall: boolean) => {
      b.flash = 1;
      audio.emit('ball:bounce', {
        pitch: b.semi + (wall ? 12 : 0) - 5,
        volume: Math.min(1, speed / 900) * (wall ? 0.5 : 1),
        pan: (b.x / Math.max(1, w)) * 2 - 1,
      });
    };
    const loop = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      // The text colour is already resolved to rgb for light and dark; a light-dark() token is not a legal canvas colour.
      const ink = getComputedStyle(cv).color;
      ctx2.clearRect(0, 0, w, h);
      ctx2.globalAlpha = 0.3;
      ctx2.fillStyle = ink;
      ctx2.fillRect(0, h - 2, w, 2);
      ctx2.globalAlpha = 1;
      for (const b of berries.current) {
        b.vy += G * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y + b.r > h - 2) {
          b.y = h - 2 - b.r;
          const speed = Math.abs(b.vy);
          b.vy = -speed * 0.86;
          if (speed > 90) bounce(b, speed, false);
          else b.vy = -(620 + Math.random() * 420); // never rest: keep the show going
        }
        if (b.x - b.r < 0 || b.x + b.r > w) {
          b.x = b.x < w / 2 ? b.r : w - b.r;
          b.vx *= -1;
          bounce(b, Math.abs(b.vx) * 2.4, true);
        }
        b.flash = Math.max(0, b.flash - dt * 4);
        const [hue, sat, light] = b.look;
        const radius = b.r + b.flash * 4;
        ctx2.beginPath();
        ctx2.arc(b.x, b.y, radius, 0, Math.PI * 2);
        ctx2.fillStyle = `hsl(${hue} ${sat}% ${light + b.flash * 20}%)`;
        ctx2.fill();
        // The waxy bloom of a ripe berry: a pale highlight and a small crown.
        ctx2.beginPath();
        ctx2.arc(b.x - radius * 0.32, b.y - radius * 0.34, radius * 0.28, 0, Math.PI * 2);
        ctx2.fillStyle = `hsl(${hue} 30% 78% / 0.55)`;
        ctx2.fill();
        ctx2.beginPath();
        ctx2.arc(b.x + radius * 0.1, b.y + radius * 0.1, radius * 0.16, 0, Math.PI * 2);
        ctx2.fillStyle = `hsl(${hue} ${sat}% ${Math.max(10, light - 14)}%)`;
        ctx2.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [audio, count, spawn]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          icon={<CirclePlus className="size-4" />}
          disabled={count >= 8}
          onClick={() => setCount((c) => Math.min(8, c + 1))}
        >
          {t('Demo.Berries.Add.Action')}
        </Button>
        <Button
          icon={<Trash2 className="size-4" />}
          disabled={count <= 1}
          onClick={() => setCount((c) => Math.max(1, c - 1))}
        >
          {t('Demo.Berries.Remove.Action')}
        </Button>
        <span className="text-xs text-mute tabular-nums">{count}</span>
        <span className="ml-auto flex gap-1.5" role="img" aria-label={t('Demo.Berries.Beat.Label')}>
          {[0, 1, 2, 3].map((i) => (
            <i
              key={i}
              className={`block size-2.5 rounded-full transition-colors ${beat === i ? 'bg-acc' : 'bg-fg/15'}`}
            />
          ))}
        </span>
      </div>
      <canvas
        ref={canvas}
        className="h-56 w-full rounded-blue-design-sm border border-line bg-bg"
        aria-label={t('Demo.Berries.Canvas.Label')}
      />
    </div>
  );
}
