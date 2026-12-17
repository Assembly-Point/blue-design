/**
 * AudioDemo.tsx: the sound lab of the demo, a playground for the APDS audio engine at /design/demo/audio.
 *
 * Where it lives: apps/demo/src, a lazy-loaded route in router.tsx, so the audio code is only
 * fetched when someone opens this page.
 * Problem: UI sounds (click, success, error...) and background loops should be easy to try and
 * mix before an app ships them. Developers need to hear the mixer, the samples and the mic in one place.
 * What it does: plays each UI sound, runs a looping beat, and shows the AudioMixer with its
 * sources (synthesised or sample). The mic button reads live input through the engine.
 * Gotcha: browsers only start audio after a user click, so nothing plays until a button is pressed.
 * Sample files come from audioSamples.ts; they are generated in code, not downloaded.
 */
import { AudioMixer, getAudio, useAudioEvent, useAudioSettings } from '@apds/audio';
import { Button, Input } from '@apds/ui';
import { CirclePlus, Disc3, Mic, MicOff, Music2, Trash2, Waves } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LOOP_BPM, sampleLoopUrl, setupDemoSounds } from './audioSamples';

const SOUNDS = [
  'click',
  'tap',
  'hover',
  'tick',
  'type',
  'toggleOn',
  'toggleOff',
  'open',
  'close',
  'success',
  'error',
  'notify',
  'whoosh',
  'pop',
];
// A major pentatonic run in semitones: any ball landing together still sounds friendly.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const HUES = [12, 38, 150, 190, 262, 320, 80, 220];

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
  semi: number;
  flash: number;
}

const NARRATION = {
  en: [
    'Welcome to the A P D S audio demo.',
    'Sound effects, music and narration each have their own fader, and the main fader rules them all.',
    'Turn on rhythm sync, and watch the bounces fall in time with the beat.',
  ],
  fr: [
    "Bienvenue dans la démo audio d'A P D S.",
    'Les effets, la musique et la narration ont chacun leur curseur, et le curseur principal les commande tous.',
    'Activez la synchro rythmique, et les rebonds tomberont en mesure avec le rythme.',
  ],
};

function BouncingBalls() {
  const audio = getAudio();
  const canvas = useRef<HTMLCanvasElement>(null);
  const balls = useRef<Ball[]>([]);
  const [count, setCount] = useState(5);
  const [beat, setBeat] = useState(-1);

  useAudioEvent(
    'beat',
    useCallback((d: unknown) => setBeat((d as { beatInBar: number }).beatInBar), []),
  );

  const spawn = useCallback((i: number, w: number): Ball => {
    const r = 11 + (i % 3) * 3;
    return {
      x: r + Math.random() * Math.max(1, w - 2 * r),
      y: 20 + Math.random() * 40,
      vx: (Math.random() - 0.5) * 260,
      vy: 0,
      r,
      hue: HUES[i % HUES.length] as number,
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
    while (balls.current.length < count) balls.current.push(spawn(balls.current.length, w));
    balls.current.length = count;

    const G = 1500;
    let last = performance.now();
    let raf = 0;
    const bounce = (b: Ball, speed: number, wall: boolean) => {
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
      const styles = getComputedStyle(cv);
      const line = styles.getPropertyValue('--ap-border') || '#888';
      ctx2.clearRect(0, 0, w, h);
      ctx2.fillStyle = line;
      ctx2.fillRect(0, h - 2, w, 2);
      for (const b of balls.current) {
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
        ctx2.beginPath();
        ctx2.arc(b.x, b.y, b.r + b.flash * 4, 0, Math.PI * 2);
        ctx2.fillStyle = `hsl(${b.hue} 80% ${52 + b.flash * 22}%)`;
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
          Ball
        </Button>
        <Button
          icon={<Trash2 className="size-4" />}
          disabled={count <= 1}
          onClick={() => setCount((c) => Math.max(1, c - 1))}
        >
          Ball
        </Button>
        <span className="text-xs text-mute tabular-nums">{count}</span>
        <span className="ml-auto flex gap-1.5" role="img" aria-label="Beat">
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
        className="h-56 w-full rounded-apds-sm border border-line bg-bg"
        aria-label="Bouncing balls"
      />
    </div>
  );
}

function Narration() {
  const audio = getAudio();
  const [speaking, setSpeaking] = useState(false);
  const [line, setLine] = useState('');
  const [fr, setFr] = useState(false);
  useAudioEvent(
    'narrator:start',
    useCallback(() => setSpeaking(true), []),
  );
  useAudioEvent(
    'narrator:end',
    useCallback(() => setSpeaking(false), []),
  );
  useAudioEvent(
    'narrator:line',
    useCallback((d: unknown) => setLine((d as { text: string }).text), []),
  );

  const narrate = () => {
    if (!audio.music.playing) audio.music.start();
    for (const text of NARRATION[fr ? 'fr' : 'en']) {
      void audio.narrator.speak(text, { lang: fr ? 'fr-CA' : 'en-US' });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          icon={speaking ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          disabled={!audio.narrator.supported}
          onClick={speaking ? () => audio.narrator.stop() : narrate}
        >
          {speaking ? 'Stop narrator' : 'Narrate'}
        </Button>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs">
          <input
            type="checkbox"
            className="accent-acc"
            checked={fr}
            onChange={(e) => setFr(e.target.checked)}
          />
          Français
        </label>
      </div>
      <p className="m-0 min-h-10 text-sm text-mute" aria-live="polite">
        {audio.narrator.supported ? line : 'Speech synthesis is not available in this browser.'}
      </p>
    </div>
  );
}

function Music() {
  const audio = getAudio();
  const s = useAudioSettings();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        icon={<Disc3 className="size-4" />}
        onClick={async () => {
          await audio.music.startSample(sampleLoopUrl(), { bpm: LOOP_BPM });
          audio.update({});
        }}
      >
        Sample loop ({LOOP_BPM} bpm)
      </Button>
      <span className="text-xs text-mute">
        Generated music follows {s.bpm} bpm; a sample sets its own tempo.
      </span>
    </div>
  );
}

export default function AudioDemo() {
  const audio = getAudio();
  const [uiSounds, setUiSounds] = useState(true);
  const [typed, setTyped] = useState('');
  useEffect(() => setupDemoSounds(audio), [audio]);
  useEffect(() => (uiSounds ? audio.attachDom() : undefined), [audio, uiSounds]);
  useEffect(() => () => audio.music.stop(), [audio]);

  return (
    <div className="flex flex-col gap-5">
      <h1 className="m-0 text-3xl font-bold tracking-tight">Audio</h1>

      <section className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
        <h2 className="m-0 text-lg font-semibold">Mixer</h2>
        <AudioMixer />
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 min-[1100px]:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
          <h2 className="m-0 text-lg font-semibold">Bouncing balls</h2>
          <BouncingBalls />
          <Music />
        </section>
        <section className="flex flex-col gap-3 rounded-apds border border-line bg-panel p-5">
          <h2 className="m-0 text-lg font-semibold">Narrator</h2>
          <Narration />
          <h2 className="m-0 mt-2 text-lg font-semibold">Interface sounds</h2>
          <label className="flex cursor-pointer items-center gap-1.5 text-sm">
            <input
              type="checkbox"
              className="accent-acc"
              checked={uiSounds}
              onChange={(e) => setUiSounds(e.target.checked)}
            />
            Clicks, hovers, scrolling and typing make sound
          </label>
          <Input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            label="Type to hear keys"
            placeholder="Type here"
          />
          <div className="flex max-h-24 flex-wrap gap-2 overflow-auto rounded-apds-sm border border-line p-2">
            {SOUNDS.map((n) => (
              <Button
                key={n}
                data-sfx="off"
                icon={<Waves className="size-4" />}
                onClick={() => audio.play(n)}
              >
                {n}
              </Button>
            ))}
          </div>
          <Button
            variant="ghost"
            className="self-start"
            icon={<Music2 className="size-4" />}
            onClick={() => audio.emit('notify:success')}
          >
            Emit notify:success
          </Button>
        </section>
      </div>
    </div>
  );
}
